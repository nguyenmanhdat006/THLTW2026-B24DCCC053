import type { BlogAuthor, BlogData, BlogPost, BlogTag } from './types';

const authors: BlogAuthor[] = [
	{
		id: 'author-1',
		name: 'Nguyen Dat',
		avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
		bio: 'Frontend developer thích viết về React, TypeScript và sản phẩm thực tế.',
		skills: ['React', 'TypeScript', 'UmiJS', 'Ant Design', 'Node.js'],
		socials: [{ label: 'GitHub', url: 'https://github.com' }],
	},
];

const tags: BlogTag[] = [
	{ id: 'tag-1', name: 'React', slug: 'react' },
	{ id: 'tag-2', name: 'TypeScript', slug: 'typescript' },
	{ id: 'tag-3', name: 'UmiJS', slug: 'umijs' },
	{ id: 'tag-4', name: 'Design', slug: 'design' },
	{ id: 'tag-5', name: 'Productivity', slug: 'productivity' },
];

const markdownBody = (title: string) => `# ${title}

//data`;

const makePost = (index: number, tagSlugs: string[]): BlogPost => {
	const day = (index % 28) + 1;
	const createdAt = `2026-03-${day.toString().padStart(2, '0')}T08:00:00.000Z`;
	return {
		id: `post-${index}`,
		title: `Bài viết blog ${index}`,
		slug: `bai-viet-blog-${index}`,
		summary: `Tóm tắt bài viết số ${index} về cách xây dựng giao diện và quản lý nội dung blog.`,
		content: markdownBody(`Bài viết blog ${index}`),
		thumbnail: `https://picsum.photos/seed/blog-${index}/800/500`,
		authorId: 'author-1',
		tagSlugs,
		status: index % 4 === 0 ? 'draft' : 'published',
		views: index * 7,
		createdAt,
		updatedAt: createdAt,
	};
};

const posts: BlogPost[] = [
	makePost(1, ['react', 'typescript']),
	makePost(2, ['react', 'design']),
	makePost(3, ['typescript', 'productivity']),
	makePost(4, ['umijs', 'react']),
	makePost(5, ['design', 'productivity']),
	makePost(6, ['react', 'umijs']),
	makePost(7, ['typescript', 'react']),
	makePost(8, ['design', 'umijs']),
	makePost(9, ['productivity', 'react']),
	makePost(10, ['typescript', 'umijs']),
	makePost(11, ['design', 'react']),
	makePost(12, ['productivity', 'typescript']),
];

export const defaultBlogData: BlogData = {
	authors,
	tags,
	posts,
};
