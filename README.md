# cockpit-simple-slug

[🇬🇧 English](#english) | [🇷🇺 Русский](#русский)

---

## English

Project: Cockpit CMS helper — server-side and admin-side slug generation

This repository implements automatic slug generation for Cockpit CMS with two interchangeable approaches:

- Bootstrap script: generates and saves a slug on content save (create/update).
- Custom field: a Vue-based field component that generates slugs, validates uniqueness via API and writes the result when the item is saved.

Common behaviour: slugs are created from a configured source text field, transliterated from Cyrillic to Latin when needed, normalized (lowercase, non-alphanumeric -> dashes) and made unique within the collection by appending numeric suffixes on collisions. The solution respects Cockpit locales and works with collections and singletons.

---

### Functionality

- Two installation options: server-side bootstrap script and admin-side custom field (Vue)
- Generate a slug from a configured source text field (on save)
- Cyrillic→Latin transliteration and Unicode diacritics removal
- Normalization: lowercasing, replace groups of non-alphanumeric characters with single dash
- Uniqueness checks within the collection (append numeric suffixes on conflict)
- Works with collections and singletons and respects Cockpit locales (per-locale suffixes)

---

### Installation (two options)

#### Option A — Bootstrap script

1. Copy the code from [script/config/bootstrap.php](script/config/bootstrap.php) into your Cockpit project's `config/bootstrap.php` (or merge the snippet into your existing bootstrap file).
2. Configure your collection: create a text field named `slug` (type = `text`) which will store the generated slug.
3. In the source field (for example `title`) options add a JSON key `slugField` with the value of the field name to generate the slug from. Example:

```
slugField: 'title',
```

The bootstrap script runs on content save events and will generate and save the slug when an item is created or updated.

![bootstrap-setup](./screenshots/settings-en-bootstrap.png)

Files:

- [script/config/bootstrap.php](script/config/bootstrap.php) — server-side script to copy or merge

---

#### Option B — Custom field (addon module)

1. Copy the [module/SlugField](module/SlugField) folder into your Cockpit installation as `COCKPIT_ROOT/addons/SlugField`.
2. Flush the application cache so Cockpit picks up the new module (`./tower app:cache:flush` from the Cockpit root, or delete `storage/cache`; not needed with `debug` enabled).
3. In the Cockpit admin create a new field and choose the custom field labeled "Slug". In the field settings set `field` to the source field name (for example `title`).

The slug is generated in the admin UI while you type in the source field: Cyrillic is transliterated, the value is normalized and checked for uniqueness within the collection (numeric suffixes are appended on conflicts). Manually edited slugs are never overwritten — only empty or previously auto-generated values are replaced.

![field-setup](./screenshots/settings-en-field.png)

Files:

 - [module/SlugField/bootstrap.php](module/SlugField/bootstrap.php) — module bootstrap (loads `admin.php` for admin requests)
 - [module/SlugField/admin.php](module/SlugField/admin.php) — admin integration: registers the field component and loads translations
 - [module/SlugField/assets/js/components.js](module/SlugField/assets/js/components.js) — registers the `field-slug` Vue component
 - [module/SlugField/assets/vue-components/fields/field-slug.js](module/SlugField/assets/vue-components/fields/field-slug.js) — Vue field component
 - [module/SlugField/i18n/ru.php](module/SlugField/i18n/ru.php) — Russian translations (optional). To add another locale, create `i18n/<lang>.php` inside the module and translate the strings.

Notes:

 - The uniqueness check uses the admin content API and applies to collections and trees; singletons skip it.
 - Auto-generation reads the source field on the same form. The source field and the slug field may be placed at the top level or inside a field set.
 - The "Read only" option is off by default: the slug is editable by default, enable the option to lock it.

---

### License

This project is licensed under the [GNU Affero General Public License v3 (AGPLv3)](https://www.gnu.org/licenses/agpl-3.0.html).

---

### Contacts

Author: Yuriy Plotnikov

Website: https://yuriyplotnikovv.ru

---

## Русский

Проект: Генерация slug для Cockpit CMS — два варианта установки

Этот репозиторий реализует автоматическую генерацию slug для Cockpit CMS двумя способами:

- Bootstrap-скрипт: генерирует и сохраняет slug при сохранении контента (создание/обновление) на стороне сервера.
- Пользовательское поле: Vue-компонент для админки, который генерирует slug в интерфейсе, проверяет уникальность через API и сохраняет результат при сохранении записи.

Общее поведение: slug формируется из заданного текстового поля, при необходимости выполняется транслитерация кириллицы в латиницу, строка нормализуется (строчные буквы, неалфавитно-цифровые символы заменяются дефисами) и при конфликтах добавляются числовые суффиксы. Решение учитывает локали Cockpit и работает с коллекциями (collections) и одиночными записями (singletons).

---

### Функциональность

- Два варианта установки: bootstrap-скрипт (сервер) и пользовательское поле (админка, Vue)
- Генерация slug из настроенного текстового поля (при сохранении для bootstrap, в интерфейсе админки для поля)
- Транслитерация кириллицы → латиница и удаление диакритики
- Нормализация: перевод в нижний регистр, замена групп неалфавитно-цифровых символов на одиночный дефис
- Проверка уникальности в пределах коллекции (добавление числового суффикса при конфликте)
- Работает с collections и singletons, учитывает локали Cockpit
- Серверный вариант использует storage API Cockpit; админский — admin API

---

### Установка (два варианта)

#### Вариант A — Bootstrap-скрипт

1. Скопируйте код из [script/config/bootstrap.php](script/config/bootstrap.php) в ваш `config/bootstrap.php` в проекте Cockpit (или объедините нужный фрагмент с существующим bootstrap-файлом).
2. В коллекции создайте текстовое поле `slug` (type = `text`) — в это поле будет записываться сгенерированный slug.
3. В опциях исходного поля (например, `title`) добавьте JSON-ключ `slugField` со значением имени исходного поля:

```
slugField: 'title',
```

Скрипт в bootstrap запускается при сохранении контента и генерирует/сохраняет slug при создании или обновлении записи.

![bootstrap-setup](./screenshots/settings-ru-bootstrap.png)

Файлы:

- [script/config/bootstrap.php](script/config/bootstrap.php) — серверный скрипт (копировать или объединить)

---

#### Вариант B — Пользовательское поле (модуль-аддон)

1. Скопируйте папку [module/SlugField](module/SlugField) в установку Cockpit как `COCKPIT_ROOT/addons/SlugField`.
2. Сбросьте кэш приложения, чтобы Cockpit подхватил новый модуль (`./tower app:cache:flush` из корня Cockpit или удалите `storage/cache`; при включённом `debug` не требуется).
3. В админке Cockpit добавьте новое поле и выберите пользовательское поле с меткой «Slug». В настройках поля укажите `field` — имя исходного поля (например `title`).

Slug генерируется в интерфейсе админки при вводе в исходное поле: кириллица транслитерируется, значение нормализуется и проверяется на уникальность в пределах коллекции (при конфликтах добавляются числовые суффиксы). Вручную отредактированные slug не перезаписываются — заменяются только пустые или ранее автосгенерированные значения.

![field-setup](./screenshots/settings-ru-field.png)

Файлы:

 - [module/SlugField/bootstrap.php](module/SlugField/bootstrap.php) — бутстрап модуля (подключает `admin.php` для запросов админки)
 - [module/SlugField/admin.php](module/SlugField/admin.php) — интеграция с админкой: регистрация компонента поля и загрузка переводов
 - [module/SlugField/assets/js/components.js](module/SlugField/assets/js/components.js) — регистрация Vue-компонента `field-slug`
 - [module/SlugField/assets/vue-components/fields/field-slug.js](module/SlugField/assets/vue-components/fields/field-slug.js) — Vue-компонент поля
 - [module/SlugField/i18n/ru.php](module/SlugField/i18n/ru.php) — перевод на русский (необязательно). Чтобы добавить другой язык, создайте `i18n/<lang>.php` внутри модуля и переведите строки.

Примечания:

 - Проверка уникальности использует админский content API и работает для collections и trees; для singletons пропускается.
 - Автогенерация читает исходное поле в той же форме. Исходное и slug-поле могут находиться на верхнем уровне или внутри field set.
 - Опция «Только для чтения» по умолчанию выключена: slug по умолчанию редактируемый, включите опцию, чтобы заблокировать ввод.

---

### Лицензия

Проект распространяется под лицензией [GNU Affero General Public License v3 (AGPLv3)](https://www.gnu.org/licenses/agpl-3.0.html).

---

### Контакты

Автор: Yuriy Plotnikov

Сайт: https://yuriyplotnikovv.ru
