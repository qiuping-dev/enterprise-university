package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.User;
import org.office.starter.service.UserService;
import org.springframework.web.bind.annotation.*;

/**
 * User 控制器，提供增删改查接口。
 */
@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /**
     * 创建用户
     * POST /users
     */
    @PostMapping
    public ApiResponse<User> createUser(@RequestBody User user) {
        User result = userService.createUser(user);
        return ApiResponse.success(result);
    }

    /**
     * 创建或更新用户（根据手机号或邮箱）
     * POST /users/create-or-update
     * Body: {
     *   "username": "用户名",
     *   "phone": "手机号",
     *   "email": "邮箱",
     *   "userType": "scholar|enterprise|teacher"
     * }
     */
    @PostMapping("/create-or-update")
    public ApiResponse<User> createOrUpdateUser(@RequestBody CreateOrUpdateUserRequest request) {
        User result = userService.createOrUpdateUser(
            request.getUsername(),
            request.getPhone(),
            request.getEmail(),
            request.getUserType()
        );
        return ApiResponse.success(result);
    }

    /**
     * 分页查询所有用户
     * GET /users?page=1&pageSize=10
     */
    @GetMapping
    public ApiResponse<PageResponse<User>> getUsers(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize) {
        PageResponse<User> result = userService.getAllUsers(page, pageSize);
        return ApiResponse.success(result);
    }

    /**
     * 根据userId查询用户
     * GET /users/user-id/{userId}
     */
    @GetMapping("/user-id/{userId}")
    public ApiResponse<User> getUserByUserId(@PathVariable Long userId) {
        User result = userService.getUserByUserId(userId);
        if (result == null) {
            return ApiResponse.error(404, "用户不存在");
        }
        return ApiResponse.success(result);
    }

    /**
     * 根据用户名查询用户
     * GET /users/username/{username}
     */
    @GetMapping("/username/{username}")
    public ApiResponse<User> getUserByUsername(@PathVariable String username) {
        User result = userService.getUserByUsername(username);
        return ApiResponse.success(result);
    }

    /**
     * 根据邮箱查询用户ID（用于考试系统，无需token）
     * GET /users/email/{email}
     */
    @GetMapping("/email/{email}")
    public ApiResponse<Long> getUserIdByEmail(@PathVariable String email) {
        User user = userService.getUserByEmail(email);
        if (user == null) {
            return ApiResponse.error(404, "用户不存在");
        }
        return ApiResponse.success(user.getId());
    }

    /**
     * 根据userId更新用户信息
     * PUT /users/{userId}
     */
    @PutMapping("/{userId}")
    public ApiResponse<User> updateUser(@PathVariable Long userId, @RequestBody User user) {
        User result = userService.updateUser(userId, user);
        return ApiResponse.success(result);
    }

    /**
     * 根据userId删除用户
     * DELETE /users/{userId}
     */
    @DeleteMapping("/{userId}")
    public ApiResponse<Void> deleteUser(@PathVariable Long userId) {
        userService.deleteUser(userId);
        return ApiResponse.success();
    }

    /**
     * 创建或更新用户请求DTO
     */
    public static class CreateOrUpdateUserRequest {
        private String username;
        private String phone;
        private String email;
        private String userType;

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getUserType() {
            return userType;
        }

        public void setUserType(String userType) {
            this.userType = userType;
        }
    }
}

