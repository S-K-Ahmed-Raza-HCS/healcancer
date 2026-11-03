import fs from 'fs';
import path from 'path';
import prisma from '../src/lib/prisma';

function toCsvRow(fields: (string | number | boolean | null | undefined)[]): string {
    return fields
        .map((val) => {
            if (val === null || val === undefined) return '';
            const str = String(val);
            if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        })
        .join(',');
}

async function exportData() {
    const targetDir = process.env.CSV_DIR || path.join(process.cwd(), 'exports');
    if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
    }

    console.log(`Starting export to directory: ${targetDir}`);

    // 1. Export Authors
    const authors = await prisma.author.findMany({ orderBy: { createdAt: 'asc' } });
    const authorHeaders = ['id', 'name', 'image', 'description', 'occupation', 'position', 'createdAt', 'updatedAt'];
    const authorRows = [toCsvRow(authorHeaders)];
    for (const a of authors) {
        authorRows.push(toCsvRow([
            a.id,
            a.name,
            a.image,
            a.description,
            a.occupation,
            a.position,
            a.createdAt.toISOString(),
            a.updatedAt.toISOString(),
        ]));
    }
    const authorsPath = path.join(targetDir, 'authors.csv');
    fs.writeFileSync(authorsPath, authorRows.join('\n'), 'utf8');
    console.log(`Exported ${authors.length} authors to ${authorsPath}`);

    // 2. Export Reviewers
    const reviewers = await prisma.reviewer.findMany({ orderBy: { createdAt: 'asc' } });
    const reviewerHeaders = ['id', 'name', 'image', 'description', 'occupation', 'signatureQuote', 'career', 'officeLocation', 'createdAt', 'updatedAt'];
    const reviewerRows = [toCsvRow(reviewerHeaders)];
    for (const r of reviewers) {
        reviewerRows.push(toCsvRow([
            r.id,
            r.name,
            r.image,
            r.description,
            r.occupation,
            r.signatureQuote,
            r.career ? (typeof r.career === 'string' ? r.career : JSON.stringify(r.career)) : '',
            r.officeLocation,
            r.createdAt.toISOString(),
            r.updatedAt.toISOString(),
        ]));
    }
    const reviewersPath = path.join(targetDir, 'reviewers.csv');
    fs.writeFileSync(reviewersPath, reviewerRows.join('\n'), 'utf8');
    console.log(`Exported ${reviewers.length} reviewers to ${reviewersPath}`);

    // 3. Export Blogs
    const blogs = await prisma.blog.findMany({ orderBy: { createdAt: 'asc' } });
    const blogHeaders = [
        'id', 'title', 'slug', 'content', 'status', 'isFeatured', 'authorId',
        'approvedBy', 'rejectionReason', 'featuredImage', 'featuredImageAlt',
        'blogAuthorId', 'reviewerId', 'seoTitle', 'seoDescription', 'seoKeywords',
        'directSummary', 'structuredData', 'originalBlogId', 'createdAt', 'updatedAt'
    ];
    const blogRows = [toCsvRow(blogHeaders)];
    for (const b of blogs) {
        blogRows.push(toCsvRow([
            b.id,
            b.title,
            b.slug,
            b.content ? (typeof b.content === 'string' ? b.content : JSON.stringify(b.content)) : '{}',
            b.status,
            b.isFeatured ? 'true' : 'false',
            b.authorId,
            b.approvedBy,
            b.rejectionReason,
            b.featuredImage,
            b.featuredImageAlt,
            b.blogAuthorId,
            b.reviewerId,
            b.seoTitle,
            b.seoDescription,
            b.seoKeywords,
            b.directSummary,
            b.structuredData,
            b.originalBlogId,
            b.createdAt.toISOString(),
            b.updatedAt.toISOString(),
        ]));
    }
    const blogsPath = path.join(targetDir, 'blogs.csv');
    fs.writeFileSync(blogsPath, blogRows.join('\n'), 'utf8');
    console.log(`Exported ${blogs.length} blogs to ${blogsPath}`);

    console.log('Export completed successfully.');
}

exportData()
    .catch((err) => {
        console.error('Export failed:', err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

