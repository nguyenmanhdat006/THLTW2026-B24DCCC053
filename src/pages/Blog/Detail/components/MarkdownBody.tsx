import { Card } from 'antd';
import { renderMarkdown } from '../../shared/markdown';

interface MarkdownBodyProps {
	content: string;
}

const MarkdownBody = ({ content }: MarkdownBodyProps) => {
	return (
		<Card bodyStyle={{ lineHeight: 1.8 }}>
			<div dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }} />
		</Card>
	);
};

export default MarkdownBody;
