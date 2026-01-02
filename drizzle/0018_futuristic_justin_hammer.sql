CREATE TABLE `troubleshooting_feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`issueId` varchar(100) NOT NULL,
	`userId` int,
	`helpful` boolean NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`userAgent` text,
	`ipHash` varchar(64),
	CONSTRAINT `troubleshooting_feedback_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `troubleshooting_feedback` ADD CONSTRAINT `troubleshooting_feedback_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;