"""Newsletters get the promotions guardrails, and an email's own date is not a deadline.

Runs without the embedding model: pytest --noconftest tests/test_newsletters_and_sent_dates.py
"""

from datetime import date, datetime, timedelta, timezone

from app.ml.priority_rules import compute_category_priority
from app.nlp.span_filter import date_in_request_sentence, is_sent_dateline

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)
RECEIVED_DAY = date(2026, 12, 1)


def _priority(slug, *, base=3, extracted=()):
    return compute_category_priority(
        base_priority=base,
        category_slug=slug,
        extracted_deadlines=list(extracted),
        confirmed_deadlines=[],
        now=NOW,
        sender_role=None,
        is_vip=False,
        calendar_busy=None,
    )


def test_newsletter_deadline_from_its_text_does_not_raise_priority():
    result = _priority("newsletters", extracted=[NOW + timedelta(hours=6)])
    assert result.deadline is None
    assert result.level == 2


def test_newsletter_label_is_capped_like_promotions():
    assert _priority("newsletters", base=5).level == 2


def test_a_user_label_still_counts_deadlines():
    assert _priority(None, extracted=[NOW + timedelta(hours=6)]).deadline is not None


def _dateline(text, phrase, resolved_day=RECEIVED_DAY):
    start = text.index(phrase)
    return is_sent_dateline(
        phrase,
        resolved_day=resolved_day,
        has_time=False,
        received_day=RECEIVED_DAY,
        text=text,
        start=start,
    )


def test_the_issue_date_on_the_day_it_was_sent_is_a_dateline():
    text = "The Weekly Brief\nDecember 1, 2026\nRead the top stories below."
    assert _dateline(text, "December 1, 2026")


def test_a_numeric_date_on_the_sent_day_is_a_dateline():
    assert _dateline("Issue #48 · 12/01/2026 · Read more", "12/01/2026")


def test_a_same_day_date_with_a_deadline_word_is_kept():
    text = "Please submit the form by December 1, 2026."
    assert not _dateline(text, "December 1, 2026")


def test_relative_today_is_not_treated_as_the_sent_date():
    assert not _dateline("Send me the slides today.", "today")


def test_a_later_date_is_not_a_dateline():
    text = "Webinar: December 3, 2026. Register now."
    assert not _dateline(text, "December 3, 2026", resolved_day=date(2026, 12, 3))


def test_a_timed_same_day_date_is_left_to_the_timestamp_rule():
    text = "December 1, 2026 at 5 PM"
    assert not is_sent_dateline(
        "December 1, 2026 at 5 PM",
        resolved_day=RECEIVED_DAY,
        has_time=True,
        received_day=RECEIVED_DAY,
        text=text,
        start=0,
    )


def _requested(text, date_phrase, task_phrases):
    return date_in_request_sentence(
        text, text.index(date_phrase), [text.index(task) for task in task_phrases]
    )


def test_today_in_an_announcement_is_not_tied_to_a_later_request():
    text = "We shipped the new dashboard today! Let me know what you think."
    assert not _requested(text, "today", ["Let me know what you think"])


def test_today_in_the_same_sentence_as_the_request_is_due():
    text = "Hi Ana,\nPlease send me the slides today. Thanks!"
    assert _requested(text, "today", ["send me the slides"])


def test_taglish_request_with_ngayon_is_due():
    text = "Pakisend ang report ngayon. Salamat po."
    assert _requested(text, "ngayon", ["Pakisend ang report"])


def test_a_request_on_another_line_is_not_the_same_sentence():
    text = "Event recap from today\nReply to this email to join the next one"
    assert not _requested(text, "today", ["Reply to this email"])
