import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { tutorId, studentId, type } = body;

    // Revalidate tutor-related pages
    if (type === 'tutor_review' && tutorId) {
      revalidatePath('/student/home');
      revalidatePath(`/student/tutor/${tutorId}`);
      revalidatePath('/tutor/profile');
      revalidatePath('/tutor/dashboard');
    }

    // Revalidate student-related pages
    if (type === 'student_rating' && studentId) {
      revalidatePath('/student/profile');
      revalidatePath(`/admin/(protected)/users/${studentId}`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Revalidation error:', error);
    return NextResponse.json({ error: 'Revalidation failed' }, { status: 500 });
  }
}
