CREATE TABLE [assessment] (
	[assessmentId] char(25),
	[assessmentLabel] nvarchar(80) NOT NULL,
	[assessmentSubject] nvarchar(255) NOT NULL,
	[assessmentBody] nvarchar(455) NOT NULL,
	[assessmentIsPinned] bit NOT NULL CONSTRAINT [assessment_assessmentIsPinned_default] DEFAULT ((0)),
	[assessmentIsActive] bit NOT NULL CONSTRAINT [assessment_assessmentIsActive_default] DEFAULT ((0)),
	[assessmentStartAt] datetime2(0) NOT NULL,
	[assessmentEndAt] datetime2(0) NOT NULL,
	CONSTRAINT [assessment_pkey] PRIMARY KEY([assessmentId]),
	CONSTRAINT [assessment_assessmentLabel_key] UNIQUE([assessmentLabel])
);
