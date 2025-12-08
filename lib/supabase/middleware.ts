import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Fix 500 Error: Force update for Vercel
export async function updateSession(request: NextRequest) {
  // 1. 创建基础响应
  let supabaseResponse = NextResponse.next({
    request,
  });

  // 2. 安全读取环境变量（不再使用感叹号 !）
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // 3. 如果没读到变量，直接放行，避免 500 崩溃
  if (!supabaseUrl || !supabaseKey) {
    console.error('⚠️ Supabase Env Vars missing in Middleware!');
    return supabaseResponse;
  }

  // 4. 初始化 Supabase
  const supabase = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // 5. 获取用户（这里只做检查，不强制抛错）
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 6. 简单的路由保护
  if (
    !user &&
    !request.nextUrl.pathname.startsWith('/login') &&
    !request.nextUrl.pathname.startsWith('/signup') &&
    !request.nextUrl.pathname.startsWith('/auth') &&
    !request.nextUrl.pathname.startsWith('/admin/login') &&
    request.nextUrl.pathname !== '/'
  ) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}