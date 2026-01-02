CREATE TABLE `trading_view_submissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`tradingViewUsername` varchar(100) NOT NULL,
	`subscriptionId` int NOT NULL,
	`email` varchar(320) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `trading_view_submissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `trading_view_submissions` ADD CONSTRAINT `trading_view_submissions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `trading_view_submissions` ADD CONSTRAINT `trading_view_submissions_subscriptionId_user_subscriptions_id_fk` FOREIGN KEY (`subscriptionId`) REFERENCES `user_subscriptions`(`id`) ON DELETE no action ON UPDATE no action;