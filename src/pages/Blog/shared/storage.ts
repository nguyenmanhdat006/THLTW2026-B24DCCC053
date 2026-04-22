import type { BlogData } from './types';
import { defaultBlogData } from './seed';

const BLOG_STORAGE_KEY = 'blog-data-v1';

export const getDefaultBlogData = (): BlogData => JSON.parse(JSON.stringify(defaultBlogData));

export const loadBlogData = (): BlogData => {
	const value = localStorage.getItem(BLOG_STORAGE_KEY);
	if (!value) return getDefaultBlogData();
	try {
		return JSON.parse(value) as BlogData;
	} catch {
		return getDefaultBlogData();
	}
};

export const saveBlogData = (data: BlogData) => {
	localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(data));
};
