CREATE TABLE `activation_codes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(6) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp NOT NULL,
	`isActive` int NOT NULL DEFAULT 1,
	`usedBy` int,
	`usedAt` timestamp,
	`createdByUserId` int NOT NULL,
	CONSTRAINT `activation_codes_id` PRIMARY KEY(`id`),
	CONSTRAINT `activation_codes_code_unique` UNIQUE(`code`)
);
