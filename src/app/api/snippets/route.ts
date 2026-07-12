import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const DEFAULT_TAGS = ['javascript', 'python', 'html', 'css', 'sql', 'react', 'markdown'];

export async function GET(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user's snippets
    const snippets = db
      .prepare('SELECT * FROM snippets WHERE user_id = ? ORDER BY created_at DESC')
      .all(user.id) as any[];

    // Fetch tags for each snippet
    for (const snippet of snippets) {
      const tags = db
        .prepare('SELECT name FROM tags WHERE snippet_id = ?')
        .all(snippet.id) as { name: string }[];
      snippet.tags = tags.map((t) => t.name);
    }

    return NextResponse.json({ snippets });
  } catch (error: any) {
    console.error('Error fetching snippets:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, content, language, is_public, tags } = await req.json();

    if (!title || !content || !language) {
      return NextResponse.json(
        { error: 'Title, content, and language are required' },
        { status: 400 }
      );
    }

    // Count user's existing snippets
    const countResult = db
      .prepare('SELECT COUNT(*) as count FROM snippets WHERE user_id = ?')
      .get(user.id) as { count: number };
    const snippetCount = countResult?.count || 0;

    const isPublicInt = is_public ? 1 : 0;

    // Feature gates for Free Tier
    if (user.plan === 'free') {
      if (snippetCount >= 3) {
        return NextResponse.json(
          { error: 'Free plan is capped at 3 snippets. Please upgrade to Pro for unlimited snippets.' },
          { status: 403 }
        );
      }

      if (isPublicInt === 0) {
        return NextResponse.json(
          { error: 'Private snippets are only available on the Pro plan.' },
          { status: 403 }
        );
      }

      // Check for custom tags gating
      if (tags && tags.length > 0) {
        const hasCustomTag = tags.some((tag: string) => !DEFAULT_TAGS.includes(tag.toLowerCase()));
        if (hasCustomTag) {
          return NextResponse.json(
            { error: 'Custom tags are only available on the Pro plan. Free plan supports: ' + DEFAULT_TAGS.join(', ') },
            { status: 403 }
          );
        }
      }
    }

    // Generate cryptographic hex ID
    const snippetId = crypto.randomBytes(8).toString('hex');

    // Start database transaction
    const insertSnippet = db.prepare(
      `INSERT INTO snippets (id, user_id, title, content, language, is_public) 
       VALUES (?, ?, ?, ?, ?, ?)`
    );

    const insertTag = db.prepare(
      'INSERT OR IGNORE INTO tags (snippet_id, name) VALUES (?, ?)'
    );

    const transaction = db.transaction(() => {
      insertSnippet.run(snippetId, user.id, title, content, language, isPublicInt);

      if (tags && Array.isArray(tags)) {
        for (const tag of tags) {
          if (tag && typeof tag === 'string') {
            insertTag.run(snippetId, tag.trim().toLowerCase());
          }
        }
      }
    });

    transaction();

    // Fetch the newly created snippet and tags to return
    const newSnippet = db.prepare('SELECT * FROM snippets WHERE id = ?').get(snippetId) as any;
    const newTags = db.prepare('SELECT name FROM tags WHERE snippet_id = ?').all(snippetId) as { name: string }[];
    newSnippet.tags = newTags.map((t) => t.name);

    return NextResponse.json({ success: true, snippet: newSnippet });
  } catch (error: any) {
    console.error('Error creating snippet:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, title, content, language, is_public, tags } = await req.json();

    if (!id || !title || !content || !language) {
      return NextResponse.json(
        { error: 'Snippet ID, title, content, and language are required' },
        { status: 400 }
      );
    }

    // Verify snippet belongs to the user
    const snippet = db.prepare('SELECT * FROM snippets WHERE id = ? AND user_id = ?').get(id, user.id) as any;
    if (!snippet) {
      return NextResponse.json({ error: 'Snippet not found or unauthorized' }, { status: 404 });
    }

    const isPublicInt = is_public ? 1 : 0;

    // Feature gates for Free Tier on updates
    if (user.plan === 'free') {
      if (isPublicInt === 0) {
        return NextResponse.json(
          { error: 'Private snippets are only available on the Pro plan.' },
          { status: 403 }
        );
      }

      if (tags && tags.length > 0) {
        const hasCustomTag = tags.some((tag: string) => !DEFAULT_TAGS.includes(tag.toLowerCase()));
        if (hasCustomTag) {
          return NextResponse.json(
            { error: 'Custom tags are only available on the Pro plan. Free plan supports: ' + DEFAULT_TAGS.join(', ') },
            { status: 403 }
          );
        }
      }
    }

    const updateSnippet = db.prepare(
      `UPDATE snippets 
       SET title = ?, content = ?, language = ?, is_public = ? 
       WHERE id = ? AND user_id = ?`
    );

    const deleteTags = db.prepare('DELETE FROM tags WHERE snippet_id = ?');
    const insertTag = db.prepare('INSERT OR IGNORE INTO tags (snippet_id, name) VALUES (?, ?)');

    const transaction = db.transaction(() => {
      updateSnippet.run(title, content, language, isPublicInt, id, user.id);
      deleteTags.run(id);

      if (tags && Array.isArray(tags)) {
        for (const tag of tags) {
          if (tag && typeof tag === 'string') {
            insertTag.run(id, tag.trim().toLowerCase());
          }
        }
      }
    });

    transaction();

    // Fetch updated snippet
    const updatedSnippet = db.prepare('SELECT * FROM snippets WHERE id = ?').get(id) as any;
    const updatedTags = db.prepare('SELECT name FROM tags WHERE snippet_id = ?').all(id) as { name: string }[];
    updatedSnippet.tags = updatedTags.map((t) => t.name);

    return NextResponse.json({ success: true, snippet: updatedSnippet });
  } catch (error: any) {
    console.error('Error updating snippet:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Snippet ID is required' }, { status: 400 });
    }

    // Verify snippet belongs to user
    const snippet = db.prepare('SELECT id FROM snippets WHERE id = ? AND user_id = ?').get(id, user.id);
    if (!snippet) {
      return NextResponse.json({ error: 'Snippet not found or unauthorized' }, { status: 404 });
    }

    // Delete snippet (tags deleted automatically because of ON DELETE CASCADE)
    db.prepare('DELETE FROM snippets WHERE id = ? AND user_id = ?').run(id, user.id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting snippet:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
