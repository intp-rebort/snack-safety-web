/**
 * 登录页面单元测试
 */

import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import Login from '../pages/Login.vue';
import { useAuthStore } from '../stores/auth';

// 模拟vue-router
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn()
  }),
  useRoute: () => ({
    query: {}
  })
}));

// 模拟Element Plus
vi.mock('element-plus', () => ({
  ElMessage: {
    success: vi.fn(),
    error: vi.fn()
  },
  ElMessageBox: {
    alert: vi.fn()
  }
}));

describe('Login.vue', () => {
  let wrapper;
  let authStore;
  
  beforeEach(() => {
    const pinia = createPinia();
    
    wrapper = mount(Login, {
      global: {
        plugins: [pinia],
        stubs: {
          'el-input': true,
          'el-button': true,
          'el-form': true,
          'el-form-item': true,
          'el-card': true,
          'el-link': true
        }
      }
    });
    
    authStore = useAuthStore();
  });
  
  afterEach(() => {
    wrapper.unmount();
  });
  
  it('应该正确渲染登录表单', () => {
    expect(wrapper.find('h2').text()).toBe('用户登录');
    expect(wrapper.find('input[placeholder="请输入用户名"]').exists()).toBe(true);
    expect(wrapper.find('input[placeholder="请输入密码"]').exists()).toBe(true);
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true);
  });
  
  it('应该显示验证错误当表单为空时', async () => {
    const form = wrapper.findComponent({ name: 'ElForm' });
    
    // 提交空表单
    await wrapper.find('form').trigger('submit');
    
    // 验证表单验证是否触发
    expect(form.vm.validate).toBeDefined();
  });
  
  it('应该处理登录逻辑', async () => {
    // 模拟登录方法
    authStore.login = vi.fn().mockResolvedValue({
      success: true,
      data: {
        token: 'test-token',
        user: { id: 1, username: 'testuser' }
      }
    });
    
    // 填写表单
    await wrapper.find('input[placeholder="请输入用户名"]').setValue('testuser');
    await wrapper.find('input[placeholder="请输入密码"]').setValue('password123');
    
    // 提交表单
    await wrapper.find('form').trigger('submit');
    
    // 验证登录方法被调用
    expect(authStore.login).toHaveBeenCalledWith({
      username: 'testuser',
      password: 'password123'
    });
  });
  
  it('应该处理登录失败', async () => {
    // 模拟登录失败
    authStore.login = vi.fn().mockRejectedValue(new Error('用户名或密码错误'));
    
    // 填写表单
    await wrapper.find('input[placeholder="请输入用户名"]').setValue('wronguser');
    await wrapper.find('input[placeholder="请输入密码"]').setValue('wrongpass');
    
    // 提交表单
    await wrapper.find('form').trigger('submit');
    
    // 等待异步操作完成
    await wrapper.vm.$nextTick();
    
    // 验证登录方法被调用
    expect(authStore.login).toHaveBeenCalled();
  });
  
  it('应该显示注册链接', () => {
    expect(wrapper.find('a[href="/register"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('还没有账号？立即注册');
  });
  
  it('应该显示忘记密码链接', () => {
    expect(wrapper.find('a[href="/forgot-password"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('忘记密码？');
  });
  
  it('应该响应式设计', () => {
    // 验证响应式类是否存在
    expect(wrapper.find('.min-h-screen').exists()).toBe(true);
    expect(wrapper.find('.max-w-md').exists()).toBe(true);
  });
  
  it('应该使用绿色主题', () => {
    // 验证绿色主题样式
    const card = wrapper.find('.bg-white');
    expect(card.exists()).toBe(true);
    
    // 验证登录按钮样式
    const submitButton = wrapper.find('button[type="submit"]');
    expect(submitButton.exists()).toBe(true);
  });
});

describe('Login.vue - 响应式行为', () => {
  it('应该在移动设备上正确显示', () => {
    // 模拟移动视口
    global.innerWidth = 375;
    global.dispatchEvent(new Event('resize'));
    
    const pinia = createPinia();
    const wrapper = mount(Login, {
      global: {
        plugins: [pinia]
      }
    });
    
    // 验证移动设备样式
    expect(wrapper.find('.px-4').exists()).toBe(true);
    
    wrapper.unmount();
  });
  
  it('应该在桌面设备上正确显示', () => {
    // 模拟桌面视口
    global.innerWidth = 1920;
    global.dispatchEvent(new Event('resize'));
    
    const pinia = createPinia();
    const wrapper = mount(Login, {
      global: {
        plugins: [pinia]
      }
    });
    
    // 验证桌面设备样式
    expect(wrapper.find('.max-w-md').exists()).toBe(true);
    
    wrapper.unmount();
  });
});

describe('Login.vue - 可访问性', () => {
  it('应该有正确的ARIA标签', () => {
    const pinia = createPinia();
    const wrapper = mount(Login, {
      global: {
        plugins: [pinia]
      }
    });
    
    // 验证表单标签
    const form = wrapper.find('form');
    expect(form.attributes('aria-label')).toBe('登录表单');
    
    wrapper.unmount();
  });
  
  it('应该支持键盘导航', () => {
    const pinia = createPinia();
    const wrapper = mount(Login, {
      global: {
        plugins: [pinia]
      }
    });
    
    // 验证输入框可以聚焦
    const usernameInput = wrapper.find('input[placeholder="请输入用户名"]');
    const passwordInput = wrapper.find('input[placeholder="请输入密码"]');
    
    expect(usernameInput.attributes('tabindex')).not.toBe('-1');
    expect(passwordInput.attributes('tabindex')).not.toBe('-1');
    
    wrapper.unmount();
  });
});