import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  // 1. 先创建一个基础的 Response
  let supabaseResponse = NextResponse.next({
    request,
  });

  // 2. 安全检查：如果环境变量没读到，直接放行，避免 500 崩溃
  // 这样你至少能看到页面（虽然可能登录不了），而不是看到报错页
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Supabase Env Vars missing in Middleware!');
    return supabaseResponse;
  }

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

  // 3. 获取用户状态
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 4. 路由保护逻辑
  // 如果没有用户，并且不是在登录/注册页，也不是在首页，则踢回登录页
  if (
    !user &&
    !request.nextUrl.pathname.startsWith('/login') &&
    !request.nextUrl.pathname.startsWith('/signup') &&
    !request.nextUrl.pathname.startsWith('/auth') && // 加上这个，防止验证回调出问题
    !request.nextUrl.pathname.startsWith('/admin/login') &&
    request.nextUrl.pathname !== '/'
  ) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}// fix middleware 500 error