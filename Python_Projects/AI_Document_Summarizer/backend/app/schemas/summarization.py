from enum import Enum

from pydantic import BaseModel, Field, field_validator, model_validator


class SummaryType(str, Enum):
    short = "short"
    detailed = "detailed"
    executive = "executive"
    bullets = "bullets"
    technical = "technical"
    section_wise = "section_wise"
    key_takeaways = "key_takeaways"
    findings = "findings"


class SummaryLength(str, Enum):
    brief = "brief"
    medium = "medium"
    detailed = "detailed"
    custom = "custom"


class SummaryStyle(str, Enum):
    simple_english = "simple_english"
    professional = "professional"
    technical = "technical"
    beginner = "beginner"


class IncludeOption(str, Enum):
    keywords = "keywords"
    main_topics = "main_topics"
    action_items = "action_items"
    dates_figures = "dates_figures"


class SummaryOptions(BaseModel):
    summary_type: SummaryType = SummaryType.short
    summary_length: SummaryLength = SummaryLength.medium
    custom_word_count: int | None = Field(default=None, ge=50, le=10000, description="Required when summary_length = custom")
    style: SummaryStyle = SummaryStyle.professional
    include: list[IncludeOption] = Field(default_factory=lambda: [IncludeOption.keywords])
    model: str | None = Field(default=None, max_length=100, description="One of the configured models; default if omitted")

    @field_validator("include")
    @classmethod
    def _dedupe(cls, v: list[IncludeOption]) -> list[IncludeOption]:
        return list(dict.fromkeys(v))

    @model_validator(mode="after")
    def _custom_needs_count(self):
        if self.summary_length == SummaryLength.custom and self.custom_word_count is None:
            raise ValueError("custom_word_count is required when summary_length is 'custom'")
        if self.summary_length != SummaryLength.custom:
            self.custom_word_count = None
        return self


class GenerateSummaryRequest(SummaryOptions):
    document_id: int = Field(gt=0)


class RegenerateSummaryRequest(BaseModel):
    """Every field optional: omitted fields keep the values of the summary being regenerated."""

    summary_type: SummaryType | None = None
    summary_length: SummaryLength | None = None
    custom_word_count: int | None = Field(default=None, ge=50, le=10000)
    style: SummaryStyle | None = None
    include: list[IncludeOption] | None = None
    model: str | None = Field(default=None, max_length=100)


class SummaryPayload(BaseModel):
    """The JSON object the model must return (also used to build the strict JSON schema sent to OpenAI)."""

    title: str = ""
    summary: str
    key_takeaways: list[str] = []
    keywords: list[str] = []
    main_topics: list[str] = []
    action_items: list[str] = []
    important_dates_and_figures: list[str] = []


class OptionCatalog(BaseModel):
    summary_types: list[dict]
    summary_lengths: list[dict]
    styles: list[dict]
    include_options: list[dict]
    models: list[str]
    default_model: str
    max_custom_summary_words: int
    max_upload_size_mb: int
    allowed_extensions: list[str]
    openai_configured: bool
