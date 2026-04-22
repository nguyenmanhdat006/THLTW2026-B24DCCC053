import { useMemo, useState } from 'react';
import { loadBlogData, saveBlogData } from '@/pages/Blog/shared/storage';
import type { BlogPost, BlogTag, PostFormValues } from '@/pages/Blog/shared/types';

const now = () => new Date().toISOString();

export default () => {
	const [authors, setAuthors] = useState(loadBlogData().authors);
	const [tags, setTags] = useState(loadBlogData().tags);
	const [posts, setPosts] = useState(loadBlogData().posts);

	const persist = (nextAuthors = authors, nextTags = tags, nextPosts = posts) => {
		saveBlogData({ authors: nextAuthors, tags: nextTags, posts: nextPosts });
	};

	const resetData = () => {
		const data = loadBlogData();
		setAuthors(data.authors);
		setTags(data.tags);
		setPosts(data.posts);
	};

	const getPostBySlug = (slug: string) => posts.find((post) => post.slug === slug);

	const addPost = (values: PostFormValues) => {
		const createdAt = now();
		const nextPost: BlogPost = {
			id: `post-${Date.now()}`,
			...values,
			views: 0,
			createdAt,
			updatedAt: createdAt,
		};
		const nextPosts = [nextPost, ...posts];
		setPosts(nextPosts);
		persist(authors, tags, nextPosts);
	};

	const updatePost = (postId: string, values: PostFormValues) => {
		const nextPosts = posts.map((post) =>
			post.id === postId
				? {
						...post,
						...values,
						updatedAt: now(),
				  }
				: post,
		);
		setPosts(nextPosts);
		persist(authors, tags, nextPosts);
	};

	const deletePost = (postId: string) => {
		const nextPosts = posts.filter((post) => post.id !== postId);
		setPosts(nextPosts);
		persist(authors, tags, nextPosts);
	};

	const increaseView = (postId: string) => {
		const nextPosts = posts.map((post) => (post.id === postId ? { ...post, views: post.views + 1 } : post));
		setPosts(nextPosts);
		persist(authors, tags, nextPosts);
	};

	const addTag = (name: string) => {
		const slug = name
			.toLowerCase()
			.trim()
			.replace(/\s+/g, '-')
			.replace(/[^a-z0-9-]/g, '');
		const exists = tags.some((tag) => tag.slug === slug);
		if (exists) return false;
		const nextTags: BlogTag[] = [{ id: `tag-${Date.now()}`, name: name.trim(), slug }, ...tags];
		setTags(nextTags);
		persist(authors, nextTags, posts);
		return true;
	};

	const updateTag = (tagId: string, name: string) => {
		const nextTags = tags.map((tag) => (tag.id === tagId ? { ...tag, name: name.trim() } : tag));
		setTags(nextTags);
		persist(authors, nextTags, posts);
	};

	const deleteTag = (tagId: string) => {
		const target = tags.find((tag) => tag.id === tagId);
		if (!target) return;
		const nextTags = tags.filter((tag) => tag.id !== tagId);
		const nextPosts = posts.map((post) => ({
			...post,
			tagSlugs: post.tagSlugs.filter((slug) => slug !== target.slug),
		}));
		setTags(nextTags);
		setPosts(nextPosts);
		persist(authors, nextTags, nextPosts);
	};

	const publishedPosts = useMemo(
		() => posts.filter((post) => post.status === 'published').sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
		[posts],
	);

	return {
		authors,
		tags,
		posts,
		publishedPosts,
		resetData,
		getPostBySlug,
		addPost,
		updatePost,
		deletePost,
		increaseView,
		addTag,
		updateTag,
		deleteTag,
	};
};
