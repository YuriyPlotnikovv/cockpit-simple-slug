const CONTAINER_ID = /^(.+?-\d+)-(.+)$/;

let instanceCount = 0;

export default {
    _meta: {
        label: 'Slug',
        info: 'Unique identifier',
        icon: 'system:assets/icon-sets/Business/links-line.svg',
        settings: [
            {name: 'readonly', type: 'boolean', opts: {default: false}},
            {name: 'placeholder', type: 'text'},
            {name: 'field', type: 'text'},
        ],
        render(value, field, context) {
            if (typeof (value) !== 'string') {
                value = JSON.stringify(value);
            }

            value = App.utils.stripTags(value);

            return context == 'table-cell' && value.length > 100 ? App.utils.truncate(value, 100) : value;
        },
    },

    data() {
        return {
            uid: `field-slug-${++instanceCount}`,
            val: this.modelValue,
        };
    },

    created() {
        this._lastAutoSlug = null;
        this._sourceEl = null;
        this._sourceInitial = null;
        this._onSourceInput = null;
        this._debouncedSourceHandler = null;
        this._wireTimeout = null;
        this._unmounted = false;
    },

    props: {
        modelValue: {
            type: String,
            default: '',
        },
        readonly: {
            type: Boolean,
            default: false,
        },
        placeholder: {
            type: String,
            default: '',
        },
        field: {
            type: String,
            default: '',
        },
        locale: {
            type: String,
            default: null,
        },
    },

    watch: {
        modelValue() {
            this.val = this.modelValue;
            this.update();
        },
    },

    methods: {
        _transliterate(value) {
            if (value === null || value === undefined) return '';
            const map = {
                'А': 'A',
                'Б': 'B',
                'В': 'V',
                'Г': 'G',
                'Д': 'D',
                'Е': 'E',
                'Ё': 'YO',
                'Ж': 'ZH',
                'З': 'Z',
                'И': 'I',
                'Й': 'Y',
                'К': 'K',
                'Л': 'L',
                'М': 'M',
                'Н': 'N',
                'О': 'O',
                'П': 'P',
                'Р': 'R',
                'С': 'S',
                'Т': 'T',
                'У': 'U',
                'Ф': 'F',
                'Х': 'KH',
                'Ц': 'TS',
                'Ч': 'CH',
                'Ш': 'SH',
                'Щ': 'SHCH',
                'Ъ': '',
                'Ы': 'Y',
                'Ь': '',
                'Э': 'E',
                'Ю': 'YU',
                'Я': 'YA',
                'а': 'a',
                'б': 'b',
                'в': 'v',
                'г': 'g',
                'д': 'd',
                'е': 'e',
                'ё': 'yo',
                'ж': 'zh',
                'з': 'z',
                'и': 'i',
                'й': 'y',
                'к': 'k',
                'л': 'l',
                'м': 'm',
                'н': 'n',
                'о': 'o',
                'п': 'p',
                'р': 'r',
                'с': 's',
                'т': 't',
                'у': 'u',
                'ф': 'f',
                'х': 'kh',
                'ц': 'ts',
                'ч': 'ch',
                'ш': 'sh',
                'щ': 'shch',
                'ъ': '',
                'ы': 'y',
                'ь': '',
                'э': 'e',
                'ю': 'yu',
                'я': 'ya',
            };

            let s = String(value || '');
            s = s.replace(/\s+/g, ' ');
            s = s.split('').map(c => map[c] !== undefined ? map[c] : c).join('');

            try {
                s = s.normalize('NFKD').replace(/\p{Diacritic}/gu, '');
            }
            catch (e) {
            }

            s = s.toLowerCase();
            s = s.replace(/[^a-z0-9]+/g, '-');
            s = s.replace(/-+/g, '-');
            s = s.replace(/^-|-$/g, '');
            return s || String(Date.now());
        },

        _makeSlug(value) {
            if (window.App && App.utils && (App.utils.slugify || App.utils.sluggify)) {
                return (App.utils.sluggify || App.utils.slugify)(String(value || ''));
            }
            return this._transliterate(value);
        },

        _escapeRegExp(s) {
            return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        },

        _localeSuffix() {
            return this.locale && this.locale !== 'default' ? '_' + this.locale : '';
        },

        _getFieldName() {
            if (this.$parent && this.$parent.field && this.$parent.field.name) {
                return this.$parent.field.name;
            }

            const own = this._getOwnContainer();
            const match = own && own.id.match(CONTAINER_ID);

            return match ? match[2] : null;
        },

        _getOwnContainer() {
            return this.$el && this.$el.closest ? this.$el.closest('app-fieldcontainer') : null;
        },

        _findSourceContainer() {
            const own = this._getOwnContainer();
            const match = own && own.id.match(CONTAINER_ID);

            if (match && own.parentElement) {
                const targetId = match[1] + '-' + this.field;
                const scoped = Array.from(own.parentElement.querySelectorAll('app-fieldcontainer'));

                if (scoped.some(c => c.id === targetId)) {
                    return document.getElementById(targetId);
                }
            }

            const suffix = '-' + this.field;

            return Array.from(document.querySelectorAll('app-fieldcontainer')).find(
                c => c.id && c.id.endsWith(suffix)
            ) || null;
        },

        _findSourceInput(container) {
            const selector = 'input, textarea, [role="textbox"], [contenteditable="true"]';

            const blocks = Array.from(container.querySelectorAll('.kiss-margin')).filter(
                block => block.querySelector(selector)
            );

            if (this.locale && blocks.length > 1) {
                const block = blocks.find(block => {
                    const badge = block.querySelector('.kiss-badge');
                    return badge && badge.textContent.trim() === this.locale;
                });

                if (block) return block.querySelector(selector);
            }

            return container.querySelector(selector);
        },

        _getModelFromUrl() {
            const m = location.pathname.match(/\/content\/(?:collection|tree|singleton)\/item\/([^\/\?]+)/);
            return m ? m[1] : null;
        },

        _getCurrentItemIdFromUrl() {
            const m = location.pathname.match(/\/content\/(?:collection|tree|singleton)\/item\/[^\/\?]+\/([^\/\?]+)/);
            return m ? m[1] : null;
        },

        async _ensureUniqueSlug(baseSlug, targetKey) {
            if (!baseSlug || !window.App || !App.request) return baseSlug;

            if (/\/content\/singleton\/item\//.test(location.pathname)) return baseSlug;

            const model = this._getModelFromUrl();
            if (!model) return baseSlug;

            let trySlug = baseSlug;
            let suffix = 0;
            const currentId = this._getCurrentItemIdFromUrl();

            while (suffix < 1000) {
                const filter = {};
                filter[targetKey] = {$regex: '^' + this._escapeRegExp(trySlug) + '$', $options: 'i'};

                try {
                    const resp = await App.request(`/content/collection/find/${model}`, {options: {filter, limit: 2}});
                    let items = resp && resp.items ? resp.items : [];

                    if (currentId) {
                        items = items.filter(i => !(i._id && String(i._id) === String(currentId)));
                    }

                    if (!items.length) {
                        return trySlug;
                    }

                    suffix++;
                    trySlug = baseSlug + '-' + suffix;
                }
                catch (e) {
                    console.warn('Slug uniqueness check failed:', e);
                    return baseSlug;
                }
            }

            return trySlug;
        },

        _debounce(fn, wait) {
            let t = null;

            const debounced = function (...args) {
                if (t) clearTimeout(t);
                t = setTimeout(() => {
                    t = null;
                    fn.apply(this, args);
                }, wait);
            };

            debounced.cancel = () => {
                if (t) clearTimeout(t);
                t = null;
            };

            return debounced;
        },

        _isAutoGeneratedSlug(slug) {

            if (!slug) return true;

            if (slug === this._lastAutoSlug) return true;

            if (this._sourceInitial === null) return false;

            const base = this._makeSlug(this._sourceInitial);

            return base !== '' && new RegExp(`^${this._escapeRegExp(base)}(?:-\\d+)?$`).test(slug);
        },

        async _applyGeneratedSlug() {
            const sourceEl = this._sourceEl;

            if (!sourceEl) return;

            const srcVal = (sourceEl.value != null ? sourceEl.value : (sourceEl.textContent || '')) || '';

            if (!srcVal) return;

            try {
                const base = this._makeSlug(srcVal);
                const targetKey = (this._getFieldName() || 'slug') + this._localeSuffix();
                const candidate = await this._ensureUniqueSlug(base, targetKey);

                if (this._isAutoGeneratedSlug(this.val)) {
                    this.val = candidate;
                    this._lastAutoSlug = candidate;
                    this.update();
                }
            }
            catch (e) {
                console.warn('Error generating slug:', e);
            }
        },

        _wireSource(attempt) {
            const sourceContainer = this._findSourceContainer();
            const sourceEl = sourceContainer ? this._findSourceInput(sourceContainer) : null;

            if (!sourceEl) {
                if (attempt < 10 && !this._unmounted) {
                    this._wireTimeout = setTimeout(() => this._wireSource(attempt + 1), 50);
                }
                return;
            }

            this._sourceEl = sourceEl;
            this._sourceInitial = (sourceEl.value != null ? sourceEl.value : (sourceEl.textContent || '')) || '';
            this._debouncedSourceHandler = this._debounce(() => this._applyGeneratedSlug(), 250);
            this._onSourceInput = () => this._debouncedSourceHandler();

            sourceEl.addEventListener('input', this._onSourceInput);

            setTimeout(() => this._applyGeneratedSlug(), 50);
        },

        update() {
            this.$emit('update:modelValue', this.val);
        },
    },

    mounted() {
        if (!this.field) return;

        this._wireSource(0);
    },

    beforeUnmount() {
        this._unmounted = true;

        if (this._wireTimeout) clearTimeout(this._wireTimeout);

        if (this._debouncedSourceHandler && this._debouncedSourceHandler.cancel) {
            this._debouncedSourceHandler.cancel();
        }

        if (this._sourceEl && this._onSourceInput) {
            this._sourceEl.removeEventListener('input', this._onSourceInput);
        }
    },

    template: /*html*/`
        <div field="slug">
            <input
                type="text"
                class="kiss-input kiss-width-1-1"
                v-model="val"
                @input="update"
                :placeholder="placeholder"
                :readonly="readonly"
            />
        </div>
    `,
};
