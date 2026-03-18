import { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getTeacherInfoByUserId, type TeacherInfo } from '../api/teacherInfo';
import { useAuth } from '../auth/AuthContext';

// 全局请求去重：记录正在进行的请求
const pendingRequests = new Map<string, Promise<any>>();

// 全局userId去重：记录已检查的userId，所有组件实例共享
// 这是关键的防重复机制：一旦某个userId检查过，所有组件实例都不再调用接口
const globalUserIdChecked = new Set<string>();

// 全局状态缓存：记录每个userId的申请状态，用于在已检查的情况下也能正确跳转
const globalApplicationStatus = new Map<string, TeacherInfo | null>();

/**
 * Hook用于检查教师申请状态并自动跳转
 * @param enabled 是否启用检查
 * @param excludePaths 排除的路径列表，在这些路径上不进行跳转
 * @param checkOnAnyRole 是否在任何角色时都检查（默认false，只在teacher角色时检查）
 * @returns { loading: boolean, application: TeacherInfo | null }
 */
export const useTeacherApplicationCheck = (
  enabled: boolean = true,
  excludePaths: string[] = ['/pending-review', '/rejected', '/application-status'],
  checkOnAnyRole: boolean = false
) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, getRole, checkAuth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [application, setApplication] = useState<TeacherInfo | null>(null);
  const checkedRef = useRef<Set<string>>(new Set()); // 使用Set记录已检查的路径+userId组合，防止重复检查（组件级别）
  const checkingRef = useRef(false); // 防止并发检查（组件级别）
  const hasCheckedRef = useRef(false); // 记录是否已经完成过检查，避免loading状态频繁变化（组件级别）
  const hasUpdatedUserTypeRef = useRef<Set<string>>(new Set()); // 记录已更新用户类型的 userId:status 组合，防止重复更新
  // 注意：userIdCheckedRef 已移到模块级别作为 globalUserIdChecked，所有组件实例共享

  // 使用useMemo稳定userId，避免user对象变化导致重复执行
  const userId = useMemo(() => {
    const storedUserId = localStorage.getItem('user_userId');
    const userIdFromUser = user?.userId || (user as any)?.id;
    return userIdFromUser || storedUserId;
  }, [user?.userId, (user as any)?.id]);

  // 使用useMemo稳定userType
  const userType = useMemo(() => user?.userType, [user?.userType]);

  useEffect(() => {
    // 如果未启用或没有userId，直接返回
    if (!enabled || !userId) {
      return;
    }

    // 检查当前路径是否在排除列表中
    // 注意：/profile 页面不应该被申请状态检查拦截，允许用户访问个人中心
    const defaultExcluded = ['/pending-review', '/rejected', '/application-status', '/application', '/profile'];
    const allExcluded = [...defaultExcluded, ...excludePaths];
    const isExcludedPath = allExcluded.includes(location.pathname);
    
    // 如果当前路径在排除列表中，不进行检查和跳转
    if (isExcludedPath) {
      return;
    }

    // 如果该userId已经检查过，需要检查当前路径是否需要跳转
    // 如果之前检查的结果是状态0，但用户现在不在/pending-review页面，应该跳转
    if (globalUserIdChecked.has(userId)) {
      const checkKey = `${location.pathname}:${userId}`;
      // 如果已经检查过当前路径，跳过
      if (checkedRef.current.has(checkKey)) {
        return;
      }
      
      // 获取之前检查的申请状态
      const cachedApplication = globalApplicationStatus.get(userId);
      
      // 如果之前检查的结果是状态1（已通过），只更新用户类型，不强制跳转
      // 用户已经通过审核，应该可以正常访问所有页面
      if (cachedApplication && cachedApplication.status === 1) {
        // 检查并更新用户类型（如果申请已通过但用户类型还不是teacher）
        const updateKey = `${userId}:1`;
        if (!hasUpdatedUserTypeRef.current.has(updateKey)) {
          const currentUserType = user?.userType || localStorage.getItem('user_type_db');
          if (currentUserType !== 'teacher') {
            hasUpdatedUserTypeRef.current.add(updateKey);
            // 调用 checkAuth 刷新用户信息，后端会返回最新的 userType
            checkAuth().catch(() => {
              // 刷新用户信息失败，静默处理
            });
          } else {
            hasUpdatedUserTypeRef.current.add(updateKey);
          }
        }
        
        // 申请已通过，允许用户正常访问所有页面，不强制跳转
        checkedRef.current.add(checkKey);
        return;
      }
      
      // 如果之前检查的结果是状态0，但用户现在不在/pending-review页面，应该跳转
      if (cachedApplication && cachedApplication.status === 0) {
        const isExcludedPath = ['/pending-review', '/application', '/rejected', '/application-status', '/profile'].includes(location.pathname);
        if (!isExcludedPath) {
          checkedRef.current.add(checkKey);
          // 使用 setTimeout 延迟跳转，避免与 RouteGuard 的 useEffect 冲突
          setTimeout(() => {
            navigate('/pending-review', { replace: true });
          }, 0);
          return;
        } else {
          // 如果已经在目标页面，标记已检查，避免重复检查
          checkedRef.current.add(checkKey);
        }
      }
      
      // 如果之前检查的结果是状态2，但用户现在不在/rejected页面，应该跳转
      if (cachedApplication && cachedApplication.status === 2) {
        const isExcludedPath = ['/rejected', '/application', '/pending-review', '/application-status', '/profile'].includes(location.pathname);
        if (!isExcludedPath) {
          checkedRef.current.add(checkKey);
          setTimeout(() => {
            navigate('/rejected', { replace: true });
          }, 0);
          return;
        } else {
          // 如果已经在目标页面，标记已检查，避免重复检查
          checkedRef.current.add(checkKey);
        }
      }
      
      // 标记当前路径已检查，但不调用接口（因为之前已经检查过）
      checkedRef.current.add(checkKey);
      return;
    }

    // 如果已经检查过当前路径和userId的组合，不重复检查
    const checkKey = `${location.pathname}:${userId}`;
    if (checkedRef.current.has(checkKey)) {
      return;
    }

    // 如果正在检查中，不重复检查
    if (checkingRef.current) {
      return;
    }

    // 如果checkOnAnyRole为false，只在teacher角色时检查
    const role = getRole();
    if (!checkOnAnyRole && role !== 'teacher') {
      return;
    }

    // 如果后端返回的userType已经是"teacher"，说明已经申请并通过了
    // 允许用户正常访问所有页面，不强制跳转
    if (userType === 'teacher') {
      // 标记已检查，避免重复检查
      checkedRef.current.add(checkKey);
      globalUserIdChecked.add(userId);
      // 不强制跳转，允许用户正常访问所有页面
      return;
    }

    // 处理申请结果的跳转逻辑
    const handleApplicationResult = (applicationInfo: TeacherInfo) => {
      // 根据申请状态直接跳转到对应页面（无论用户是否选择了角色）
      // 对于学者用户，如果有待审核或审核不通过的状态，也需要跳转
      if (applicationInfo.status === 0) {
        // 待审核：直接跳转到等待审核页面（无论角色是scholar还是teacher）
        // 确保状态为0时，无论当前在哪个页面（除了排除的页面），都跳转到待审核页面
        const isExcludedPath = ['/pending-review', '/application', '/rejected', '/application-status', '/profile'].includes(location.pathname);
        if (!isExcludedPath) {
          // 跳转前标记已检查，避免跳转后再次检查
          checkedRef.current.add(checkKey);
          globalUserIdChecked.add(userId); // 使用全局Set
          // 使用 setTimeout 延迟跳转，避免与 RouteGuard 的 useEffect 冲突
          setTimeout(() => {
            navigate('/pending-review', { replace: true });
          }, 0);
        } else {
          // 如果已经在目标页面，标记已检查，避免重复检查
          checkedRef.current.add(checkKey);
          globalUserIdChecked.add(userId);
        }
      } else if (applicationInfo.status === 1) {
        // 已通过：检查并更新用户类型（如果申请已通过但用户类型还不是teacher）
        const updateKey = `${userId}:1`;
        if (!hasUpdatedUserTypeRef.current.has(updateKey)) {
          const currentUserType = user?.userType || localStorage.getItem('user_type_db');
          if (currentUserType !== 'teacher') {
            hasUpdatedUserTypeRef.current.add(updateKey);
            // 调用 checkAuth 刷新用户信息，后端会返回最新的 userType
            checkAuth().catch(() => {
              // 刷新用户信息失败，静默处理
            });
          } else {
            hasUpdatedUserTypeRef.current.add(updateKey);
          }
        }
        
        // 申请已通过，标记已检查，允许用户正常访问所有页面
        // 只有在从申请页面提交后，才需要跳转到首页（这个跳转逻辑在 Application/index.tsx 中处理）
        checkedRef.current.add(checkKey);
        globalUserIdChecked.add(userId);
      } else if (applicationInfo.status === 2) {
        // 不通过：直接跳转到不通过页面（无论角色是scholar还是teacher）
        const isExcludedPath = ['/rejected', '/application', '/pending-review', '/application-status', '/profile'].includes(location.pathname);
        if (!isExcludedPath) {
          // 跳转前标记已检查，避免跳转后再次检查
          checkedRef.current.add(checkKey);
          globalUserIdChecked.add(userId); // 使用全局Set
          setTimeout(() => {
            navigate('/rejected', { replace: true });
          }, 0);
        } else {
          // 如果已经在目标页面，标记已检查，避免重复检查
          checkedRef.current.add(checkKey);
          globalUserIdChecked.add(userId);
        }
      }
    };

    // 检查申请状态
    const checkApplication = async () => {
      // 再次检查是否已经检查过（防止并发）
      if (checkedRef.current.has(checkKey) || checkingRef.current) {
        return;
      }

      // 全局请求去重：如果相同的请求正在进行，等待它完成
      const requestKey = `getTeacherInfoByUserId:${userId}`;
      if (pendingRequests.has(requestKey)) {
        // 如果已经有请求在进行，立即标记当前路径和userId，避免重复调用
        checkedRef.current.add(checkKey);
        globalUserIdChecked.add(userId); // 使用全局Set
        
        // 等待已有请求完成
        try {
          const result = await pendingRequests.get(requestKey);
          if (result) {
            setApplication(result);
            // 缓存申请状态
            globalApplicationStatus.set(userId, result);
            // 处理跳转逻辑
            handleApplicationResult(result);
          }
          hasCheckedRef.current = true;
        } catch (error) {
          hasCheckedRef.current = true;
        }
        return;
      }

      try {
        checkingRef.current = true;
        // 只在第一次检查时显示loading，避免闪烁
        if (!hasCheckedRef.current) {
          setLoading(true);
        }
        // 立即标记当前路径和userId为已检查，防止并发调用
        checkedRef.current.add(checkKey);
        globalUserIdChecked.add(userId); // 使用全局Set，确保所有组件实例共享

        // 创建请求Promise并保存到全局Map
        const requestPromise = getTeacherInfoByUserId(String(userId));
        pendingRequests.set(requestKey, requestPromise);

        // 根据userId查询申请信息
        const applicationInfo = await requestPromise;
        
        // 请求完成后从Map中移除
        pendingRequests.delete(requestKey);

        if (applicationInfo) {
          setApplication(applicationInfo);
          // 缓存申请状态
          globalApplicationStatus.set(userId, applicationInfo);
          handleApplicationResult(applicationInfo);
          // userId已在调用前标记，这里不需要重复标记
        } else {
          // 如果没有申请，缓存null状态
          globalApplicationStatus.set(userId, null);
          const currentRole = getRole();
          if (currentRole === 'teacher') {
            // 如果用户选择了teacher角色，跳转到申请页面
            if (location.pathname !== '/application') {
              navigate('/application', { replace: true });
            }
          }
          // 如果角色是scholar或未选择角色，没有申请记录是正常的，不需要跳转
          // userId已在调用前标记，这里不需要重复标记
        }
        
        // 标记已完成检查
        hasCheckedRef.current = true;
      } catch (error) {
        // 请求失败时也从Map中移除，避免Map中残留Promise导致问题
        pendingRequests.delete(requestKey);
        // 如果获取失败，不进行跳转，让用户正常访问页面
        
        // userId已在调用前标记，这里不需要重复标记
        // 但需要确保hasCheckedRef被设置，避免loading状态问题
        hasCheckedRef.current = true;
      } finally {
        setLoading(false);
        checkingRef.current = false;
      }
    };

    checkApplication();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    // 注意：不包含userType作为依赖项，避免userType变化导致重复调用
    // userId变化时会重新检查（比如切换用户），但同一userId只检查一次
  }, [enabled, location.pathname, checkOnAnyRole, userId]);

  return { loading, application };
};

