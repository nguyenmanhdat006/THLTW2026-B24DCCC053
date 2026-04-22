export type BlogPostStatus = 'draft' | 'published';

export interface BlogAuthor {
	id: string;
	name: string;
	avatar: string;
	bio: string;
	skills: string[];
	socials: { label: string; url: string }[];
}

export interface BlogTag {
	id: string;
	name: string;
	slug: string;
}

export interface BlogPost {
	id: string;
	title: string;
	slug: string;
	summary: string;
	content: string;
	thumbnail: string;
	authorId: string;
	tagSlugs: string[];
	status: BlogPostStatus;
	views: number;
	createdAt: string;
	updatedAt: string;
}

export interface BlogData {
	authors: BlogAuthor[];
	tags: BlogTag[];
	posts: BlogPost[];
}

export interface PostFormValues {
	title: string;
	slug: string;
	summary: string;
	content: string;
	thumbnail: string;
	authorId: string;
	tagSlugs: string[];
	status: BlogPostStatus;
}
