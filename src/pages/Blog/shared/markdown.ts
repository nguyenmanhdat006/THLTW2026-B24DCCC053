const escapeHtml = (value: string) =>
	value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');

const parseInline = (value: string) => {
	let text = escapeHtml(value);
	text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
	text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
	text = text.replace(/`(.*?)`/g, '<code>$1</code>');
	text = text.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
	return text;
};

export const renderMarkdown = (markdown: string) => {
	const lines = (markdown || '').split('\n');
	const output: string[] = [];
	let inList = false;

	for (const line of lines) {
		const trimmed = line.trim();

		if (!trimmed) {
			if (inList) {
				output.push('</ul>');
				inList = false;
			}
			continue;
		}

		if (trimmed.startsWith('### ')) {
			if (inList) {
				output.push('</ul>');
				inList = false;
			}
			output.push(`<h3>${parseInline(trimmed.replace('### ', ''))}</h3>`);
			continue;
		}

		if (trimmed.startsWith('## ')) {
			if (inList) {
				output.push('</ul>');
				inList = false;
			}
			output.push(`<h2>${parseInline(trimmed.replace('## ', ''))}</h2>`);
			continue;
		}

		if (trimmed.startsWith('# ')) {
			if (inList) {
				output.push('</ul>');
				inList = false;
			}
			output.push(`<h1>${parseInline(trimmed.replace('# ', ''))}</h1>`);
			continue;
		}

		if (trimmed.startsWith('- ')) {
			if (!inList) {
				output.push('<ul>');
				inList = true;
			}
			output.push(`<li>${parseInline(trimmed.replace('- ', ''))}</li>`);
			continue;
		}

		if (inList) {
			output.push('</ul>');
			inList = false;
		}
		output.push(`<p>${parseInline(trimmed)}</p>`);
	}

	if (inList) output.push('</ul>');

	return output.join('');
};
