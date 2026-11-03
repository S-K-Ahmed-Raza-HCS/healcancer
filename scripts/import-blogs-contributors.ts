import fs from 'fs';
import path from 'path';
import prisma from '../src/lib/prisma';

function parseCsv(content: string): string[][] {
    const records: string[][] = [];
    let row: string[] = [];
    let entry = '';
    let inQuotes = false;

    for (let i = 0; i < content.length; i++) {
        const char = content[i];
        const nextChar = content[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                entry += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            row.push(entry);
            entry = '';
        } else if ((char === '\r' || char === '\n') && !inQuotes) {
            if (char === '\r' && nextChar === '\n') i++;
            row.push(entry);
            entry = '';
            if (row.length > 0 && !(row.length === 1 && row[0] === '')) {
                records.push(row);
            }
            row = [];
        } else {
            entry += char;
        }
    }
    if (entry || row.length > 0) {
        row.push(entry);
        records.push(row);
    }
    return records;
}

function parseDate(val: string): Date {
    if (!val || !val.trim()) return new Date();
    const d = new Date(val.trim());
    return isNaN(d.getTime()) ? new Date() : d;
}

async function importData() {
    const targetDir = process.env.CSV_DIR || path.join(process.cwd(), 'exports');
    console.log(`Starting import from directory: ${targetDir}`);

    // 1. Import Authors
    const authorsFile = path.join(targetDir, 'authors.csv');
    if (fs.existsSync(authorsFile)) {
        const content = fs.readFileSync(authorsFile, 'utf8');
        const rows = parseCsv(content);
        if (rows.length > 1) {
            const header = rows[0].map(h => h.trim());
            const colIdx = new Map(header.map((h, i) => [h, i]));

            let count = 0;
            for (let i = 1; i < rows.length; i++) {
                const record = rows[i];
                const get = (col: string) => {
                    const idx = colIdx.get(col);
                    return idx !== undefined && idx < record.length ? record[idx] : '';
                };

                const id = get('id');
                const name = get('name');
                if (!id || !name) continue;

                const createdAt = parseDate(get('createdAt'));
                const updatedAt = parseDate(get('updatedAt'));

                await prisma.author.upsert({
                    where: { id },
                    create: {
                        id,
                        name,
                        image: get('image') || null,
                        description: get('description') || null,
                        occupation: get('occupation') || null,
                        position: get('position') || null,
                        createdAt,
                        updatedAt,
                    },
                    update: {
                        name,
                        image: get('image') || null,
                        description: get('description') || null,
                        occupation: get('occupation') || null,
                        position: get('position') || null,
                        createdAt,
                        updatedAt,
                    },
                });
                count++;
            }
            console.log(`Successfully imported/upserted ${count} authors from ${authorsFile}`);
        }
    } else {
        console.log(`Skipping authors (not found at ${authorsFile})`);
    }

    // 2. Import Reviewers
    const reviewersFile = path.join(targetDir, 'reviewers.csv');
    if (fs.existsSync(reviewersFile)) {
        const content = fs.readFileSync(reviewersFile, 'utf8');
        const rows = parseCsv(content);
        if (rows.length > 1) {
            const header = rows[0].map(h => h.trim());
            const colIdx = new Map(header.map((h, i) => [h, i]));

            let count = 0;
            for (let i = 1; i < rows.length; i++) {
                const record = rows[i];
                const get = (col: string) => {
                    const idx = colIdx.get(col);
                    return idx !== undefined && idx < record.length ? record[idx] : '';
                };

                const id = get('id');
                const name = get('name');
                if (!id || !name) continue;

                let careerJson: any = null;
                const rawCareer = get('career');
                if (rawCareer) {
                    try {
                        careerJson = JSON.parse(rawCareer);
                    } catch {
                        careerJson = [rawCareer];
                    }
                }

                const createdAt = parseDate(get('createdAt'));
                const updatedAt = parseDate(get('updatedAt'));

                await prisma.reviewer.upsert({
                    where: { id },
                    create: {
                        id,
                        name,
                        image: get('image') || null,
                        description: get('description') || null,
                        occupation: get('occupation') || null,
                        signatureQuote: get('signatureQuote') || null,
                        career: careerJson,
                        officeLocation: get('officeLocation') || null,
                        createdAt,
                        updatedAt,
                    },
                    update: {
                        name,
                        image: get('image') || null,
                        description: get('description') || null,
                        occupation: get('occupation') || null,
                        signatureQuote: get('signatureQuote') || null,
                        career: careerJson,
                        officeLocation: get('officeLocation') || null,
                        createdAt,
                        updatedAt,
                    },
                });
                count++;
            }
            console.log(`Successfully imported/upserted ${count} reviewers from ${reviewersFile}`);
        }
    } else {
        console.log(`Skipping reviewers (not found at ${reviewersFile})`);
    }

    // 3. Import Blogs
    const blogsFile = path.join(targetDir, 'blogs.csv');
    if (fs.existsSync(blogsFile)) {
        const content = fs.readFileSync(blogsFile, 'utf8');
        const rows = parseCsv(content);
        if (rows.length > 1) {
            const header = rows[0].map(h => h.trim());
            const colIdx = new Map(header.map((h, i) => [h, i]));

            // Lookup fallback admin user for authorId foreign key
            const fallbackUser = await prisma.user.findFirst({
                where: { role: { in: ['SUPERADMIN', 'ADMIN'] }, clerkId: { not: null } },
            });
            const fallbackClerkId = fallbackUser?.clerkId || 'admin-fallback';

            let count = 0;
            for (let i = 1; i < rows.length; i++) {
                const record = rows[i];
                const get = (col: string) => {
                    const idx = colIdx.get(col);
                    return idx !== undefined && idx < record.length ? record[idx] : '';
                };

                const id = get('id');
                const title = get('title');
                const slug = get('slug');
                if (!id || !title || !slug) continue;

                let contentJson: any = {};
                const rawContent = get('content');
                if (rawContent) {
                    try {
                        contentJson = JSON.parse(rawContent);
                    } catch {
                        contentJson = { type: 'doc', text: rawContent };
                    }
                }

                let authorId = get('authorId');
                if (authorId) {
                    const userExists = await prisma.user.findUnique({ where: { clerkId: authorId } });
                    if (!userExists) {
                        authorId = fallbackClerkId;
                    }
                } else {
                    authorId = fallbackClerkId;
                }

                let approvedBy: string | null = get('approvedBy') || null;
                if (approvedBy) {
                    const appExists = await prisma.user.findUnique({ where: { clerkId: approvedBy } });
                    if (!appExists) approvedBy = null;
                }

                let blogAuthorId: string | null = get('blogAuthorId') || null;
                if (blogAuthorId) {
                    const baExists = await prisma.author.findUnique({ where: { id: blogAuthorId } });
                    if (!baExists) blogAuthorId = null;
                }

                let reviewerId: string | null = get('reviewerId') || null;
                if (reviewerId) {
                    const revExists = await prisma.reviewer.findUnique({ where: { id: reviewerId } });
                    if (!revExists) reviewerId = null;
                }

                const createdAt = parseDate(get('createdAt'));
                const updatedAt = parseDate(get('updatedAt'));

                await prisma.blog.upsert({
                    where: { id },
                    create: {
                        id,
                        title,
                        slug,
                        content: contentJson,
                        status: (get('status') as any) || 'DRAFT',
                        isFeatured: get('isFeatured')?.toLowerCase() === 'true',
                        authorId,
                        approvedBy,
                        rejectionReason: get('rejectionReason') || null,
                        featuredImage: get('featuredImage') || null,
                        featuredImageAlt: get('featuredImageAlt') || null,
                        blogAuthorId,
                        reviewerId,
                        seoTitle: get('seoTitle') || null,
                        seoDescription: get('seoDescription') || null,
                        seoKeywords: get('seoKeywords') || null,
                        directSummary: get('directSummary') || null,
                        structuredData: get('structuredData') || null,
                        originalBlogId: get('originalBlogId') || null,
                        createdAt,
                        updatedAt,
                    },
                    update: {
                        title,
                        slug,
                        content: contentJson,
                        status: (get('status') as any) || 'DRAFT',
                        isFeatured: get('isFeatured')?.toLowerCase() === 'true',
                        authorId,
                        approvedBy,
                        rejectionReason: get('rejectionReason') || null,
                        featuredImage: get('featuredImage') || null,
                        featuredImageAlt: get('featuredImageAlt') || null,
                        blogAuthorId,
                        reviewerId,
                        seoTitle: get('seoTitle') || null,
                        seoDescription: get('seoDescription') || null,
                        seoKeywords: get('seoKeywords') || null,
                        directSummary: get('directSummary') || null,
                        structuredData: get('structuredData') || null,
                        originalBlogId: get('originalBlogId') || null,
                        createdAt,
                        updatedAt,
                    },
                });
                count++;
            }
            console.log(`Successfully imported/upserted ${count} blogs from ${blogsFile}`);
        }
    } else {
        console.log(`Skipping blogs (not found at ${blogsFile})`);
    }

    console.log('Import completed successfully.');
}

importData()
    .catch((err) => {
        console.error('Import failed:', err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

