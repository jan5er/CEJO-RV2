CREATE TYPE "public"."country_indicator" AS ENUM('population', 'gdp_per_capita', 'area', 'population_density');--> statement-breakpoint
CREATE TABLE "climate_stations" (
	"id" integer PRIMARY KEY NOT NULL,
	"iso3" char(3) NOT NULL,
	"name" text NOT NULL,
	"capital" boolean DEFAULT false NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"elevation" integer NOT NULL,
	"period_start" integer NOT NULL,
	"period_end" integer NOT NULL,
	"temperature" double precision[] NOT NULL,
	"precipitation" double precision[] NOT NULL,
	CONSTRAINT "climate_stations_temperature_months" CHECK (array_length("climate_stations"."temperature", 1) = 12),
	CONSTRAINT "climate_stations_precipitation_months" CHECK (array_length("climate_stations"."precipitation", 1) = 12)
);
--> statement-breakpoint
CREATE TABLE "country_stats" (
	"iso3" char(3) NOT NULL,
	"indicator" "country_indicator" NOT NULL,
	"value" double precision NOT NULL,
	"year" integer NOT NULL,
	CONSTRAINT "country_stats_iso3_indicator_pk" PRIMARY KEY("iso3","indicator")
);
--> statement-breakpoint
CREATE INDEX "climate_stations_iso3_idx" ON "climate_stations" USING btree ("iso3");