import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Snippet ID is required' }, { status: 400 });
    }

    // Retrieve snippet
    const snippet = db.prepare('SELECT * FROM snippets WHERE id = ?').get(id) as any;
    if (!snippet) {
      return NextResponse.json({ error: 'Snippet not found' }, { status: 404 });
    }

    // If private, check if user is the owner
    if (snippet.is_public === 0) {
      const user = await getUserFromRequest(req);
      if (!user || user.id !== snippet.user_id) {
        return NextResponse.json({ error: 'Snippet is private' }, { status: 403 });
      }
    } else {
      // Increment views count for public snippet
      db.prepare('UPDATE snippets SET views = views + 1 WHERE id = ?').run(id);
      snippet.views += 1;
    }

    // Retrieve tags
    const tags = db.prepare('SELECT name FROM tags WHERE snippet_id = ?').all(id) as { name: string }[];
    snippet.tags = tags.map((t) => t.name);

    return NextResponse.json({ snippet });
  } catch (error: any) {
    console.error('Error fetching public snippet:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// POST endpoint to increment copies
export async function POST(req: Request) {
  try {
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json({ error: 'Snippet ID is required' }, { status: 400 });
    }

    // Increment copies count
    db.prepare('UPDATE snippets SET copies = copies + 1 WHERE id = ?').run(id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error incrementing snippet copies:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
