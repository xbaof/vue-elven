import { getErrorMessage } from '@/api/http/error'
import { StatusCodeEnum } from '@/enums/httpEnum'
import { useAuthStore } from '@/store/modules/auth'
import { usePermissionStore } from '@/store/modules/permission'
import { useUserStore } from '@/store/modules/user'
import type { RouteLocationNormalized, Router } from 'vue-router'

// 白名单路由
const whiteList = ['/login', '/redirect']

function createBeforeEachGuard(router: Router) {
  return async (to: RouteLocationNormalized, _from: RouteLocationNormalized) => {
    window.$loadingBar.start()
    const authStore = useAuthStore()
    const token = authStore.getToken

    // 已登录
    if (token) {
      if (to.path === '/login') {
        return { path: '/' }
      }

      const permissionStore = usePermissionStore()
      // 首次登录或刷新时，拉取用户信息并挂载动态路由
      if (!permissionStore.isDynamicRouteAdded) {
        try {
          const userStore = useUserStore()
          await Promise.all([userStore.fetchUserInfo(), permissionStore.buildRoutes()])
          if (!to.name || !router.hasRoute(to.name)) {
            if (to.path === '/404' && to.redirectedFrom !== undefined) {
              return {
                path: to.redirectedFrom?.fullPath,
                replace: true,
                query: to.query
              }
            }
            return {
              path: to.path,
              query: to.query,
              hash: to.hash,
              replace: true
            }
          }
        } catch (error) {
          const { status, code } = error as { status?: number; code?: number }
          window.$message.error(getErrorMessage(error))
          // 凭证失效：清空登录态并回到登录页
          if (status === StatusCodeEnum.UNAUTHORIZED || code === StatusCodeEnum.UNAUTHORIZED) {
            authStore.logOut()
            return '/login'
          }
          // 其他错误只中断导航，保留登录态
          return false
        }
      }
      return
    }

    return whiteList.some((item) => to.path === item || to.path.startsWith(`${item}/`)) ? undefined : '/login'
  }
}

function createAfterEachGuard() {
  return () => {
    window.$loadingBar.finish()
  }
}

export function setupRouterGuard(router: Router) {
  router.beforeEach(createBeforeEachGuard(router))
  router.afterEach(createAfterEachGuard())
  // 导航异常时结束进度条
  router.onError((error) => {
    window.$loadingBar.finish()
    console.error('[router] 导航异常', error)
  })
}

export default setupRouterGuard
