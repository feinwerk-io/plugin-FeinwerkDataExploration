<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Unit;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkDataExploration\FeinwerkDataExploration;

/**
 * Every script in javascripts/ and every stylesheet in stylesheets/ reaches Matomo's asset manager, and nothing is
 * registered that is not there (the kit brought javascripts/connectorinstaller.js and
 * stylesheets/connectorinstaller.css: without the registration the installer button would keep a second click).
 */
class AssetsTest extends TestCase
{
    private const PREFIX = 'plugins/FeinwerkDataExploration/';

    private static function plugin(): FeinwerkDataExploration
    {
        // the asset hooks need nothing the constructor sets up (plugin.json, Matomo's container)
        return (new \ReflectionClass(FeinwerkDataExploration::class))->newInstanceWithoutConstructor();
    }

    /** @return string[] the plugin's files in $directory with one of $extensions, as Matomo paths */
    private static function files(string $directory, array $extensions): array
    {
        $files = [];
        foreach ((array) scandir(__DIR__ . '/../../' . $directory) as $name) {
            if (in_array(pathinfo((string) $name, PATHINFO_EXTENSION), $extensions, true)) {
                $files[] = self::PREFIX . $directory . '/' . $name;
            }
        }
        sort($files);

        return $files;
    }

    public function test_every_script_is_registered(): void
    {
        $registered = [];
        self::plugin()->getJavaScriptFiles($registered);

        self::assertContains(self::PREFIX . 'javascripts/connectorinstaller.js', $registered);
        $sorted = $registered;
        sort($sorted);
        self::assertSame(self::files('javascripts', ['js']), $sorted);
    }

    /** an icon Matomo's font does not have shows as an empty gap in its button */
    public function test_every_icon_exists_in_matomos_icon_font(): void
    {
        $font = (string) file_get_contents(PIWIK_INCLUDE_PATH . '/plugins/Morpheus/stylesheets/base/icons.css');
        $used = [];
        foreach ([...(array) glob(__DIR__ . '/../../vue/src/*.vue'), ...(array) glob(__DIR__ . '/../../templates/*.twig')] as $file) {
            preg_match_all('/class="(?:[^"]*\s)?(icon-[a-z0-9-]+)/', (string) file_get_contents((string) $file), $found);
            foreach ($found[1] as $icon) {
                $used[$icon] = basename((string) $file);
            }
        }
        self::assertNotEmpty($used);
        $missing = array_filter($used, static fn (string $icon): bool => preg_match('/\.' . preg_quote($icon, '/') . '(?![a-z0-9-])/', $font) !== 1, ARRAY_FILTER_USE_KEY);
        self::assertSame([], $missing);
    }

    /**
     * Matomo compiles every stylesheet (also .css) with its LESS compiler; the one of Matomo 5 (less.php 3) does the
     * arithmetic inside calc(), so `calc(1px + var(--x))` became `calc(1px)` with PHP warnings: escaped as ~"calc(...)"
     * it reaches the browser unchanged.
     */
    public function test_calc_is_escaped_for_the_less_compiler(): void
    {
        $unescaped = [];
        foreach (self::files('stylesheets', ['less', 'css']) as $file) {
            $lines = (array) file(__DIR__ . '/../../' . substr($file, strlen(self::PREFIX)));
            foreach ($lines as $number => $line) {
                $plain = preg_replace('/~"[^"]*"/', '', (string) $line);
                if (stripos((string) $plain, 'calc(') !== false) {
                    $unescaped[] = $file . ':' . ($number + 1);
                }
            }
        }
        self::assertSame([], $unescaped);
    }

    /**
     * Every filled Matomo button (`btn` without btn-outline, btn-flat or btn-link) in the plugin's Vue screens is the
     * plugin's primary button, whose text reaches 4.5:1; Matomo's own `btn` has white text on the brand colour. The
     * kit's connector installer page (templates/connectorInstaller.twig) follows with the kit.
     */
    public function test_filled_buttons_are_the_primary_button(): void
    {
        $plain = [];
        foreach ((array) glob(__DIR__ . '/../../vue/src/*.vue') as $file) {
            preg_match_all('/(["\'])([^"\'\n]*)\1/', (string) file_get_contents((string) $file), $strings);
            foreach ($strings[2] as $string) {
                $classes = preg_split('/\s+/', trim($string)) ?: [];
                if (in_array('btn', $classes, true) && array_intersect($classes, ['btn-outline', 'btn-flat', 'btn-link', 'fwde-primary']) === []) {
                    $plain[] = basename((string) $file) . ': ' . $string;
                }
            }
        }
        self::assertSame([], $plain);
    }

    /** light mode: the brand colour mixed with black; dark mode: the brand colour, lightened on hover, with dark text */
    private const PRIMARY_RULES = [
        'light' => ['color-mix(in srgb, var(--theme-color-brand, #43a047) 60%, #000)', 'color: #fff !important'],
        'light hover' => ['color-mix(in srgb, var(--theme-color-brand, #43a047) 48%, #000)'],
        'dark' => ['background: var(--theme-color-brand, #00d7e3)', 'color: #111 !important'],
        'dark hover' => ['color-mix(in srgb, var(--theme-color-brand, #00d7e3) 80%, #fff)'],
        'focus' => ['outline: 2px solid var(--theme-color-focus-ring, #0969da)', 'outline-offset: 2px'],
    ];

    /** Matomo's default brand colours (light, dark) of both lines, core/Plugin/ThemeStyles.php */
    private const BRANDS = ['Matomo 6' => ['#00b4be', '#00d7e3'], 'Matomo 5' => ['#43a047', '#778fd4']];

    /**
     * The primary button's rules, light and dark (the explicit mode and "auto" with a dark system setting), with the
     * focus ring outside the button; its text reaches at least 4.5:1 with the default brand colour of Matomo 5 and 6
     * in every state. Disabled buttons keep Matomo's disabled colours (the rules skip them).
     */
    public function test_the_primary_button_reaches_four_and_a_half_to_one(): void
    {
        $css = (string) file_get_contents(__DIR__ . '/../../stylesheets/fwde-ui.css');
        foreach (self::PRIMARY_RULES as $state => $declarations) {
            foreach ($declarations as $declaration) {
                self::assertStringContainsString($declaration, $css, $state);
            }
        }
        foreach (['', '[data-theme-mode="dark"] ', '[data-theme-mode="auto"] '] as $mode) {
            self::assertStringContainsString($mode . '.btn.fwde-primary:not(:disabled):not(.disabled):not([disabled])', $css);
        }
        // the whole chain, as on the other rules: on an <input type="submit"> Matomo's own focus rule outranks a shorter one
        self::assertStringContainsString('.btn.fwde-primary:not(:disabled):not(.disabled):not([disabled]):focus-visible', $css);

        $ratios = [];
        foreach (self::BRANDS as $line => [$light, $dark]) {
            $ratios[$line . ' light'] = self::contrast(self::mix($light, 60, '#000'), '#fff');
            $ratios[$line . ' light hover'] = self::contrast(self::mix($light, 48, '#000'), '#fff');
            $ratios[$line . ' dark'] = self::contrast($dark, '#111');
            $ratios[$line . ' dark hover'] = self::contrast(self::mix($dark, 80, '#fff'), '#111');
        }
        self::assertSame([], array_keys(array_filter($ratios, static fn (float $ratio): bool => $ratio < 4.5)));
    }

    /**
     * The segmented switch outlines its chosen option in the primary button's colour (the brand colour mixed with black
     * in light mode, the brand colour in dark mode): accent text and a 2 px accent frame on the switch's surface, so only
     * the primary buttons (Apply, Save) are filled. Its focus ring follows Matomo's in light mode; in dark mode Matomo's
     * ring reaches only 2.9:1 on the switch, so it keeps a lighter one. Text and frame reach 4.5:1 on the surface with
     * the default brand colour of Matomo 5 and 6.
     */
    public function test_the_segmented_switch_outlines_its_chosen_option_in_the_primary_accent(): void
    {
        $css = (string) file_get_contents(__DIR__ . '/../../stylesheets/fwde-ui.css');
        foreach ([
            '--fwde-ui-accent: #006c72;',
            '--fwde-ui-accent: color-mix(in srgb, var(--theme-color-brand, #43a047) 60%, #000);',
            '--fwde-ui-focus: var(--theme-color-focus-ring, #0969da);',
        ] as $declaration) {
            self::assertStringContainsString($declaration, $css);
        }
        // dark: the explicit mode and "auto" with a dark system setting
        self::assertSame(2, substr_count($css, '--fwde-ui-accent: var(--theme-color-brand, #00d7e3);'));
        // the components and the page itself
        self::assertSame(4, substr_count($css, '--fwde-ui-focus: #8fc0f5;'));
        foreach (['#1976d2', '#6aa9f0'] as $ownBlue) {
            self::assertStringNotContainsString($ownBlue, $css);
        }

        $start = strpos($css, '.fwde-segmented .fwde-segmented__option--active,');
        self::assertNotFalse($start);
        $rule = substr($css, $start, strpos($css, '}', $start) - $start);
        foreach (['background: var(--fwde-ui-surface)', 'color: var(--fwde-ui-accent)', 'box-shadow: inset 0 0 0 2px var(--fwde-ui-accent)'] as $declaration) {
            self::assertStringContainsString($declaration, $rule);
        }
        self::assertStringNotContainsString('background: var(--fwde-ui-accent)', $css, 'no filled option');

        $text = [];
        foreach (self::BRANDS as $line => [$light, $dark]) {
            $text[$line . ' light'] = self::contrast(self::mix($light, 60, '#000'), '#fff');
            $text[$line . ' dark'] = self::contrast($dark, '#23272b');
        }
        self::assertSame([], array_keys(array_filter($text, static fn (float $ratio): bool => $ratio < 4.5)));
        // the rings of options not chosen, on the switch's surface (#fff, dark #23272b)
        $rings = ['light' => self::contrast('#0969da', '#fff'), 'dark' => self::contrast('#8fc0f5', '#23272b')];
        self::assertSame([], array_keys(array_filter($rings, static fn (float $ratio): bool => $ratio < 3)));
    }

    /**
     * A value with var() is accepted when the stylesheet is read and fails only later, so a fixed colour written before it
     * is dropped: a browser without color-mix() (Safari before 16.2, Chrome before 111) would show the primary button
     * without a background. Every color-mix() sits inside an @supports block; outside it the fixed colours stay.
     */
    public function test_color_mix_only_where_the_browser_knows_it(): void
    {
        $css = (string) preg_replace('~/\*.*?\*/~s', '', (string) file_get_contents(__DIR__ . '/../../stylesheets/fwde-ui.css'));
        $outside = '';
        $depth = 0;
        $inSupports = false;
        $length = strlen($css);
        for ($i = 0; $i < $length; $i++) {
            if (!$inSupports && substr($css, $i, 9) === '@supports') {
                $inSupports = true;
                $depth = 0;
            }
            $char = $css[$i];
            if ($inSupports) {
                if ($char === '{') {
                    $depth++;
                } elseif ($char === '}' && --$depth === 0) {
                    $inSupports = false;
                }
                continue;
            }
            $outside .= $char;
        }
        self::assertStringContainsString('color-mix(', $css);
        self::assertStringNotContainsString('color-mix(', $outside);
    }

    /**
     * Matomo's focus ring reaches only 2.9:1 on the dark side panel (#23272b): in dark mode the primary button's ring
     * is the lighter one of the segmented switch
     */
    public function test_the_primary_focus_ring_is_light_in_dark_mode(): void
    {
        $css = (string) file_get_contents(__DIR__ . '/../../stylesheets/fwde-ui.css');
        $focus = '.btn.fwde-primary:not(:disabled):not(.disabled):not([disabled]):focus-visible';
        self::assertStringContainsString('[data-theme-mode="dark"] ' . $focus, $css);
        self::assertStringContainsString('[data-theme-mode="auto"] ' . $focus, $css);
        self::assertSame(2, substr_count($css, 'outline-color: #8fc0f5;'));
        self::assertGreaterThanOrEqual(3, self::contrast('#8fc0f5', '#23272b'));
    }

    /** color-mix(in srgb, $a $percent%, $b) */
    private static function mix(string $a, int $percent, string $b): string
    {
        [$x, $y] = [self::rgb($a), self::rgb($b)];
        $mixed = array_map(static fn (int $p, int $q): int => (int) round($p * $percent / 100 + $q * (100 - $percent) / 100), $x, $y);

        return vsprintf('#%02x%02x%02x', $mixed);
    }

    /** @return int[] */
    private static function rgb(string $hex): array
    {
        $hex = ltrim($hex, '#');
        if (strlen($hex) === 3) {
            $hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
        }

        return array_map('hexdec', str_split($hex, 2));
    }

    /** WCAG contrast ratio of two colours */
    private static function contrast(string $a, string $b): float
    {
        $luminance = static function (string $hex): float {
            $channels = array_map(static function (int $value): float {
                $c = $value / 255;

                return $c <= 0.04045 ? $c / 12.92 : (($c + 0.055) / 1.055) ** 2.4;
            }, self::rgb($hex));

            return 0.2126 * $channels[0] + 0.7152 * $channels[1] + 0.0722 * $channels[2];
        };
        [$high, $low] = [max($luminance($a), $luminance($b)), min($luminance($a), $luminance($b))];

        return ($high + 0.05) / ($low + 0.05);
    }

    public function test_every_stylesheet_is_registered(): void
    {
        $registered = [];
        self::plugin()->getStylesheetFiles($registered);

        self::assertContains(self::PREFIX . 'stylesheets/connectorinstaller.css', $registered);
        $sorted = $registered;
        sort($sorted);
        self::assertSame(self::files('stylesheets', ['css', 'less']), $sorted);
    }
}
