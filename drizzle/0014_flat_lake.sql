CREATE TABLE `indicator_reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`indicatorId` int NOT NULL,
	`rating` int NOT NULL,
	`title` varchar(200),
	`comment` text,
	`isVerifiedPurchase` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `indicator_reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `indicator_wishlists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`indicatorId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `indicator_wishlists_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `indicators` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`longDescription` text,
	`price` decimal(10,2) NOT NULL,
	`stripePriceId` varchar(255),
	`stripeProductId` varchar(255),
	`fileKey` varchar(512) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`category` varchar(100),
	`complexity` enum('low','medium','high') DEFAULT 'medium',
	`subscriptionTier` enum('tier1','tier2','tier3','tier4') DEFAULT 'tier1',
	`imageUrl` varchar(512),
	`features` text,
	`averageRating` decimal(3,2) DEFAULT '0',
	`reviewCount` int NOT NULL DEFAULT 0,
	`isFeatured` boolean NOT NULL DEFAULT false,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `indicators_id` PRIMARY KEY(`id`),
	CONSTRAINT `indicators_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `user_indicator_purchases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`indicatorId` int NOT NULL,
	`orderId` int NOT NULL,
	`purchasedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_indicator_purchases_id` PRIMARY KEY(`id`)
);
