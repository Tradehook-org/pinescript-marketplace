ALTER TABLE `indicators` MODIFY COLUMN `fileKey` varchar(512);--> statement-breakpoint
ALTER TABLE `indicators` MODIFY COLUMN `fileName` varchar(255);--> statement-breakpoint
ALTER TABLE `indicators` ADD `tier` varchar(100) DEFAULT 'technical-indicator';--> statement-breakpoint
ALTER TABLE `indicators` DROP COLUMN `subscriptionTier`;