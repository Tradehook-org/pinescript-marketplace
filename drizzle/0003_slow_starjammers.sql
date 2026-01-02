CREATE TABLE `reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`productId` int NOT NULL,
	`rating` int NOT NULL,
	`title` varchar(200),
	`comment` text,
	`isVerifiedPurchase` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `products` ADD `winRate` decimal(5,2);--> statement-breakpoint
ALTER TABLE `products` ADD `profitFactor` decimal(5,2);--> statement-breakpoint
ALTER TABLE `products` ADD `maxDrawdown` decimal(5,2);--> statement-breakpoint
ALTER TABLE `products` ADD `avgTrade` decimal(10,2);--> statement-breakpoint
ALTER TABLE `products` ADD `totalTrades` int;--> statement-breakpoint
ALTER TABLE `products` ADD `averageRating` decimal(3,2) DEFAULT '0';--> statement-breakpoint
ALTER TABLE `products` ADD `reviewCount` int DEFAULT 0 NOT NULL;