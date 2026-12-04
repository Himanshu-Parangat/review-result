CREATE TABLE `assessment` (
	`assessmentId` text(25) PRIMARY KEY,
	`assessmentLabel` text(80) NOT NULL UNIQUE,
	`assessmentSubject` text(255) NOT NULL,
	`assessmentBody` text(455) NOT NULL,
	`assessmentIsPinned` integer DEFAULT false NOT NULL,
	`assessmentIsActive` integer DEFAULT false NOT NULL,
	`assessmentStartAt` integer NOT NULL,
	`assessmentEndAt` integer NOT NULL
);
