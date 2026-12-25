<?php

declare(strict_types=1);

use TwigCsFixer\Config\Config;
use TwigCsFixer\File\Finder;
use TwigCsFixer\Ruleset\Ruleset;
use TwigCsFixer\Standard\TwigCsFixer;

$ruleset = new Ruleset();
$ruleset->addStandard(new TwigCsFixer());

$finder = new Finder();
$finder->in('templates/');
// Copies of theme bundle files with one changed line each (Altcha form theme, alt text of images). They keep the
// style of the originals, so they are not linted here. After a theme update compare them with vendor/ instead.
$finder->exclude('bundles/ItechWorldSuluTailwindThemeBundle/forms');
$finder->exclude('bundles/ItechWorldSuluTailwindThemeBundle/blocks/common');

$config = new Config();
$config->allowNonFixableRules();
$config->setRuleset($ruleset);
$config->setFinder($finder);

// $config->addTwigExtension(new Sulu\Twig\Extensions\PortalExtension());
// $config->addTokenParser(new Sulu\Twig\Extensions\TokenParser\PortalTokenParser());

return $config;
