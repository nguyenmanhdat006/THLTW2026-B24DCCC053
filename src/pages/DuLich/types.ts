export type Category = 'Biển' | 'Núi' | 'Thành phố';
export type SortKey = 'ratingDesc' | 'ratingAsc' | 'priceAsc' | 'priceDesc';

export interface Destination {
	id: string;
	name: string;
	location: string;
	category: Category;
	image: string;
	description: string;
	rating: number;
	visitHours: number;
	foodCost: number;
	lodgingCost: number;
	transportCost: number;
}

export interface ItineraryItem {
	id: string;
	destinationId: string;
	date: string;
}

export interface BudgetBreakdown {
	food: number;
	lodging: number;
	transport: number;
}

export interface PlanSnapshot {
	id: string;
	planName: string;
	createdAt: string;
	items: ItineraryItem[];
	budgetLimit: number;
	totals: BudgetBreakdown;
	totalCost: number;
}

export interface TravelStorageState {
	destinations: Destination[];
	itineraryItems: ItineraryItem[];
	planHistory: PlanSnapshot[];
	budgetLimit: number;
}
