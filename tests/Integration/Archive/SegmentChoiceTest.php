<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration\Archive;

use Piwik\ArchiveProcessor\Rules;
use Piwik\Cache;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Archive\SegmentChoice;
use Piwik\Plugins\SegmentEditor\API as SegmentEditorApi;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * What the save panel tells about archiving an exploration for the website's pre-processed segments.
 *
 * @group FeinwerkDataExploration
 */
class SegmentChoiceTest extends IntegrationTestCase
{
    public function provideContainerConfig()
    {
        return ['Piwik\\Access' => new FakeAccess()];
    }

    public function setUp(): void
    {
        parent::setUp();
        FakeAccess::$superUser = true;
        Fixture::createWebsite('2026-01-01 00:00:00');
        // a pre-processed segment needs browser archiving off
        Rules::setBrowserTriggerArchiving(false);
    }

    public function tearDown(): void
    {
        Rules::setBrowserTriggerArchiving(true);
        parent::tearDown();
    }

    public function testAnAdminSeesTheSegmentsThatMultiplyTheWork(): void
    {
        FakeAccess::clearAccess(false, [1], [1], 'bert');
        SegmentEditorApi::getInstance()->add("Bert's <own>", 'deviceType==tablet', 1, true, false);
        FakeAccess::$superUser = true;
        SegmentEditorApi::getInstance()->add('Mobile & more', 'deviceType==smartphone', 1, true, true);
        SegmentEditorApi::getInstance()->add('Real time', 'deviceType==desktop', 1, false, true);
        Cache::flushAll();
        FakeAccess::clearAccess(false, [1], [1], 'carla');

        $choice = SegmentChoice::forWebsite(1, new ArchiveSettings());
        $this->assertSame(['offered' => true, 'canChoose' => true, 'count' => 2, 'names' => ['Mobile & more']], $choice,
            'another user\'s own segment is counted, not named; a real-time one is not archived');
    }

    public function testOthersAndAnInstanceThatDecidesHaveNoChoice(): void
    {
        SegmentEditorApi::getInstance()->add('Mobile', 'deviceType==smartphone', 1, true, true);
        Cache::flushAll();
        FakeAccess::clearAccess(false, [], [1], 'anna', [1]);
        $this->assertSame(['offered' => true, 'canChoose' => false, 'count' => 0, 'names' => []], SegmentChoice::forWebsite(1, new ArchiveSettings()));

        FakeAccess::clearAccess(false, [1], [1], 'carla');
        $this->assertFalse(SegmentChoice::forWebsite(1, new ArchiveSettings(segments: ArchiveSettings::SEGMENTS_NONE))['offered']);
        $this->assertFalse(SegmentChoice::forWebsite(1, new ArchiveSettings(segments: ArchiveSettings::SEGMENTS_ALL))['offered']);
        $this->assertFalse(SegmentChoice::forWebsite(1, new ArchiveSettings(reports: false))['offered']);
    }
}
