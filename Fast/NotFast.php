<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Fast;

/**
 * The fast copy cannot answer a question; the message is a sentence for the user, or empty.
 */
final class NotFast extends \RuntimeException
{
    /** there is no fast copy on this Matomo */
    public const MISSING = 'missing';
    /** the copy has a reason: a website or day that is not copied, a column, a value it compares differently */
    public const REFUSED = 'refused';
    /** the period has more actions than one question may read */
    public const TOO_MANY_HITS = 'too_many_hits';

    public function __construct(public readonly string $reason, string $text = '', ?\Throwable $previous = null)
    {
        parent::__construct($text, 0, $previous);
    }
}
