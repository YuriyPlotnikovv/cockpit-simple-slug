<?php

$this->on('app.layout.assets', function (array &$assets, $context) {
    if ($context === 'app:footer') {
        $assets[] = ['src' => 'slugfield:assets/js/components.js', 'type' => 'module'];
    }
});

$this->on('app.admin.i18n.load', function ($locale, $i18n) {
    $langFile = __DIR__ . '/i18n/' . $locale . '.php';

    if (\file_exists($langFile)) {
        $i18n->load($langFile, $locale);
    }
});
