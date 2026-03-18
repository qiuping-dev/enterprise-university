import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextInput,
  Select,
  Textarea,
  Button,
  Text,
  Group,
  Radio,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  User,
  Certificate,
  Info,
  PaperPlaneTilt,
} from '@phosphor-icons/react';
import request from '../../services/request';
import { UploadBox } from './components/UploadBox';
import { useAuth } from '../../auth/AuthContext';
import { getTeacherInfoByUserId, type TeacherInfo as TeacherInfoType } from '../../api/teacherInfo';

// 表单数据类型
interface FormData {
  fullName: string;
  gender: 'male' | 'female' | '';
  age: string;
  phone: string;
  email: string;
  teachingYears: string;
  subject: string;
  education: string;
  school: string;
  introduction: string;
  teacherCert: string | null;
  eduCert: string | null;
  profCert: string | null;
  achievementCert: string | null;
}

// 后端返回的TeacherInfo类型
interface TeacherInfo {
  id: number;
  fullName: string;
  gender: number;
  age: number;
  phone: string;
  email: string;
  teachingYears: string;
  subject: string;
  education: string;
  school: string;
  introduction: string;
  teacherCertUrl: string;
  eduCertUrl: string;
  profCertUrl: string | null;
  achievementCertUrl: string | null;
  status: number; // 0-待审核, 1-通过, 2-驳回
  reviewComments: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function Application() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    gender: '',
    age: '',
    phone: '',
    email: '',
    teachingYears: '',
    subject: '',
    education: '',
    school: '',
    introduction: '',
    teacherCert: null,
    eduCert: null,
    profCert: null,
    achievementCert: null,
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [userId, setUserId] = useState<string | null>(null);
  const [existingApplication, setExistingApplication] = useState<TeacherInfoType | null>(null);
  const [loadingApplication, setLoadingApplication] = useState(true);

  // 从用户信息中获取userId、手机号和邮箱，并查询已有申请信息
  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        // 获取userId（从localStorage或user对象中）
        const storedUserId = localStorage.getItem('user_userId');
        const userIdFromUser = user.userId || (user as any).id;
        const userIdValue = userIdFromUser || storedUserId;
        
        if (userIdValue) {
          // userId统一转换为字符串
          const userIdStr = String(userIdValue);
          setUserId(userIdStr);

          // 查询已有申请信息
          try {
            setLoadingApplication(true);
            const application = await getTeacherInfoByUserId(userIdStr);
            if (application) {
              setExistingApplication(application);
              
              // 回填表单数据
              const genderMap: Record<number, 'male' | 'female' | ''> = {
                1: 'male',
                2: 'female',
                0: '',
              };
              
              setFormData({
                fullName: application.fullName || '',
                gender: genderMap[application.gender] || '',
                age: String(application.age || ''),
                phone: application.phone || '',
                email: application.email || '',
                teachingYears: application.teachingYears || '',
                subject: application.subject || '',
                education: application.education || '',
                school: application.school || '',
                introduction: application.introduction || '',
                teacherCert: application.teacherCertUrl || null,
                eduCert: application.eduCertUrl || null,
                profCert: application.profCertUrl || null,
                achievementCert: application.achievementCertUrl || null,
              });
            }
          } catch (error) {
          } finally {
            setLoadingApplication(false);
          }
        }

        // 从user对象中获取手机号、邮箱和用户名（如果申请信息中没有）
        const phone = (user as any).phoneNumber || (user as any).phone || '';
        const email = (user as any).email || '';
        const username = (user as any).username || '';

        if (phone || email || username) {
          setFormData(prev => ({
            ...prev,
            fullName: prev.fullName || username || '',
            phone: prev.phone || phone || '',
            email: prev.email || email || '',
          }));
        }
      }
    };

    fetchUserData();
  }, [user]);

  // 验证表单
  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = '请输入姓名';
    }

    if (!formData.gender) {
      newErrors.gender = '请选择性别';
    }

    if (!formData.age) {
      newErrors.age = '请输入年龄';
    } else {
      const ageNum = parseInt(formData.age);
      if (isNaN(ageNum) || ageNum < 18 || ageNum > 65) {
        newErrors.age = '年龄必须在18-65岁之间';
      }
    }

    // 手机号和邮箱从用户信息中获取，不需要验证（因为已经是从用户信息中获取的）
    // 但如果用户信息中没有，仍然需要验证
    if (!formData.phone.trim()) {
      newErrors.phone = '手机号码不能为空，请先登录';
    } else if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = '请输入有效的11位手机号码';
    }

    if (!formData.email.trim()) {
      newErrors.email = '电子邮箱不能为空，请先登录';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = '请输入有效的邮箱地址';
    }

    if (!formData.teachingYears) {
      newErrors.teachingYears = '请选择从业年限';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = '请输入授课方向';
    }

    if (!formData.education) {
      newErrors.education = '请选择最高学历';
    }

    if (!formData.school.trim()) {
      newErrors.school = '请输入毕业院校';
    }

    if (!formData.introduction.trim()) {
      newErrors.introduction = '请输入个人简介';
    } else {
      const introLength = formData.introduction.trim().length;
      if (introLength > 500) {
        newErrors.introduction = '个人简介字数不能超过500字';
      }
    }

    if (!formData.teacherCert) {
      newErrors.teacherCert = '请上传职业技能认证/教师资格证';
    }

    if (!formData.eduCert) {
      newErrors.eduCert = '请上传学历/学位证书';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 提交表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      notifications.show({
        title: '表单验证失败',
        message: '请检查并完善必填项',
        color: 'red',
      });
      return;
    }

    setSubmitting(true);

    try {
      // 转换性别：male -> 1, female -> 2
      const genderMap: Record<string, number> = {
        'male': 1,
        'female': 2,
      };
      const genderValue = formData.gender ? genderMap[formData.gender] : 0;

      // 检查userId是否存在
      if (!userId) {
        notifications.show({
          title: '提交失败',
          message: '无法获取用户ID，请先登录',
          color: 'red',
        });
        setSubmitting(false);
        return;
      }

      // 构建基础提交数据
      const baseData = {
        fullName: formData.fullName,
        gender: genderValue,
        age: parseInt(formData.age),
        phone: formData.phone,
        email: formData.email,
        teachingYears: formData.teachingYears,
        subject: formData.subject,
        education: formData.education,
        school: formData.school,
        introduction: formData.introduction,
        teacherCertUrl: formData.teacherCert || undefined,
        eduCertUrl: formData.eduCert || undefined,
        profCertUrl: formData.profCert || undefined,
        achievementCertUrl: formData.achievementCert || undefined,
      };

      let teacherInfo: TeacherInfo;

      // 如果有已有申请，走更新接口；否则走创建接口
      if (existingApplication && existingApplication.id) {
        // 更新申请（不需要userId）
        const response = await request.put<TeacherInfo>(`/teacher/info/${existingApplication.id}`, baseData);
        teacherInfo = response.data;
        notifications.show({
          title: '更新成功',
          message: '您的申请已更新，等待重新审核',
          color: 'green',
        });
      } else {
        // 创建新申请（需要userId）
        const submitData = {
          ...baseData,
          userId: userId,  // 创建时需要携带用户ID
        };
        const response = await request.post<TeacherInfo>('/teacher/apply', submitData);
        teacherInfo = response.data;
        notifications.show({
          title: '提交成功',
          message: '您的申请已提交，等待审核',
          color: 'green',
        });
      }

      // 更新已有申请信息（转换类型：将 null 转换为 undefined）
      const convertedTeacherInfo: TeacherInfoType = {
        ...teacherInfo,
        profCertUrl: teacherInfo.profCertUrl ?? undefined,
        achievementCertUrl: teacherInfo.achievementCertUrl ?? undefined,
        reviewComments: teacherInfo.reviewComments ?? undefined,
      };
      setExistingApplication(convertedTeacherInfo);

      // 根据状态进行跳转
      if (teacherInfo.status === 1) {
        // 已通过：跳转到系统首页
        navigate('/');
      } else if (teacherInfo.status === 0) {
        // 待审核：跳转到等待审核页面
        navigate('/pending-review');
      } else if (teacherInfo.status === 2) {
        // 不通过：跳转到不通过页面
        navigate('/rejected');
      } else {
        // 其他状态：跳转到状态页面
        navigate('/application-status', {
          state: {
            status: teacherInfo.status,
            reviewComments: teacherInfo.reviewComments,
            fullName: teacherInfo.fullName,
          },
        });
      }

      // 重置表单
      setFormData({
        fullName: '',
        gender: '',
        age: '',
        phone: '',
        email: '',
        teachingYears: '',
        subject: '',
        education: '',
        school: '',
        introduction: '',
        teacherCert: null,
        eduCert: null,
        profCert: null,
        achievementCert: null,
      });
      setErrors({});
    } catch (error: any) {
      notifications.show({
        title: '提交失败',
        message: error?.message || '提交申请失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // 重置表单
  const handleReset = () => {
    setFormData({
      fullName: '',
      gender: '',
      age: '',
      phone: '',
      email: '',
      teachingYears: '',
      subject: '',
      education: '',
      school: '',
      introduction: '',
      teacherCert: null,
      eduCert: null,
      profCert: null,
      achievementCert: null,
    });
    setErrors({});
  };


  // 如果正在加载申请信息，显示加载状态
  if (loadingApplication) {
    return (
      <div className="bg-[#F5F7FA] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <Container size="xl" className="max-w-4xl mx-auto">
          <div className="text-center py-20">
            <Text size="lg" c="dimmed">加载申请信息中...</Text>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F7FA] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <Container size="xl" className="max-w-4xl mx-auto">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-[clamp(1.8rem,4vw,2.5rem)] font-bold text-gray-800 mb-2">
            世界企业大学 - 职业技能教师入驻申请
          </h1>
          <p className="text-[#6B7280]">
            {existingApplication ? '修改您的申请信息，完成后重新提交审核' : '填写以下信息，完成入驻审核，为大学生提供专业的职业技能教学服务'}
          </p>
          <div className="w-24 h-1 bg-[#0F4C81] mx-auto mt-4 rounded-full"></div>
        </div>

        {/* 已有申请提示 */}
        {existingApplication && (
          <Paper shadow="sm" radius="md" p="md" className="bg-blue-50 border border-blue-200 mb-6">
            <div className="flex items-start">
              <Info size={20} className="text-blue-600 mr-2 mt-0.5" weight="bold" />
              <div className="flex-1">
                <Text size="sm" fw={500} c="blue.7" mb={4}>
                  您已有申请记录
                </Text>
                <Text size="xs" c="dimmed">
                  {existingApplication.status === 0 && '当前状态：待审核'}
                  {existingApplication.status === 1 && '当前状态：已通过'}
                  {existingApplication.status === 2 && '当前状态：已驳回'}
                  {existingApplication.status === 2 && existingApplication.reviewComments && ` - ${existingApplication.reviewComments}`}
                </Text>
                <Text size="xs" c="dimmed" mt={4}>
                  您可以修改以下信息后重新提交申请
                </Text>
              </div>
            </div>
          </Paper>
        )}

        {/* 表单卡片 */}
        <Paper shadow="lg" radius="xl" p={{ base: 24, sm: 32, md: 40 }} className="bg-white">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* 基本信息模块 */}
            <section>
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <User size={20} className="text-[#0F4C81] mr-2" weight="bold" />
                基本信息
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 姓名 */}
                <TextInput
                  label="姓名"
                  placeholder="请输入您的真实姓名"
                  required
                  value={formData.fullName}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, fullName: e.target.value }));
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                  }}
                  error={errors.fullName}
                  classNames={{
                    input: 'rounded-lg border-gray-300 focus:border-[#0F4C81] focus:ring-2 focus:ring-[#0F4C81]/20',
                  }}
                />

                {/* 性别 */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    性别 <span className="text-[#F53F3F]">*</span>
                  </label>
                  <Radio.Group
                    value={formData.gender}
                    onChange={(value) => {
                      setFormData((prev) => ({ ...prev, gender: value as 'male' | 'female' }));
                      if (errors.gender) setErrors((prev) => ({ ...prev, gender: undefined }));
                    }}
                    error={errors.gender}
                  >
                    <Group mt="xs">
                      <Radio value="male" label="男" />
                      <Radio value="female" label="女" />
                    </Group>
                  </Radio.Group>
                </div>

                {/* 年龄 */}
                <TextInput
                  label="年龄"
                  type="number"
                  placeholder="请输入您的年龄"
                  required
                  min={18}
                  max={65}
                  value={formData.age}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, age: e.target.value }));
                    if (errors.age) setErrors((prev) => ({ ...prev, age: undefined }));
                  }}
                  error={errors.age}
                  classNames={{
                    input: 'rounded-lg border-gray-300 focus:border-[#0F4C81] focus:ring-2 focus:ring-[#0F4C81]/20',
                  }}
                />

                {/* 手机号 - 只读，从用户信息中获取 */}
                <TextInput
                  label="手机号码"
                  type="tel"
                  placeholder="从用户信息中获取"
                  required
                  readOnly
                  value={formData.phone || ''}
                  error={errors.phone}
                  classNames={{
                    input: 'rounded-lg border-gray-300 bg-gray-50 cursor-not-allowed',
                  }}
                  disabled={!formData.phone}
                />

                {/* 邮箱 - 只读，从用户信息中获取 */}
                <TextInput
                  label="电子邮箱"
                  type="email"
                  placeholder="从用户信息中获取"
                  required
                  readOnly
                  value={formData.email || ''}
                  error={errors.email}
                  classNames={{
                    input: 'rounded-lg border-gray-300 bg-gray-50 cursor-not-allowed',
                  }}
                  disabled={!formData.email}
                />

                {/* 从业年限 */}
                <Select
                  label="从业年限"
                  placeholder="请选择从业年限"
                  required
                  data={[
                    { value: '0-1', label: '0-1年' },
                    { value: '1-3', label: '1-3年' },
                    { value: '3-5', label: '3-5年' },
                    { value: '5-10', label: '5-10年' },
                    { value: '10+', label: '10年以上' },
                  ]}
                  value={formData.teachingYears || null}
                  onChange={(value) => {
                    setFormData((prev) => ({ ...prev, teachingYears: value || '' }));
                    if (errors.teachingYears)
                      setErrors((prev) => ({ ...prev, teachingYears: undefined }));
                  }}
                  error={errors.teachingYears}
                  classNames={{
                    input: 'rounded-lg border-gray-300 focus:border-[#0F4C81] focus:ring-2 focus:ring-[#0F4C81]/20',
                  }}
                />

                {/* 授课方向 */}
                <TextInput
                  label="授课方向"
                  placeholder="如：Python编程、Java开发、产品经理、UI设计、职场沟通、数据分析"
                  required
                  value={formData.subject}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, subject: e.target.value }));
                    if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                  }}
                  error={errors.subject}
                  classNames={{
                    input: 'rounded-lg border-gray-300 focus:border-[#0F4C81] focus:ring-2 focus:ring-[#0F4C81]/20',
                  }}
                />

                {/* 最高学历 */}
                <Select
                  label="最高学历"
                  placeholder="请选择学历"
                  required
                  data={[
                    { value: 'highSchool', label: '高中及以下' },
                    { value: 'juniorCollege', label: '大专' },
                    { value: 'bachelor', label: '本科' },
                    { value: 'master', label: '硕士' },
                    { value: 'doctor', label: '博士' },
                  ]}
                  value={formData.education || null}
                  onChange={(value) => {
                    setFormData((prev) => ({ ...prev, education: value || '' }));
                    if (errors.education) setErrors((prev) => ({ ...prev, education: undefined }));
                  }}
                  error={errors.education}
                  classNames={{
                    input: 'rounded-lg border-gray-300 focus:border-[#0F4C81] focus:ring-2 focus:ring-[#0F4C81]/20',
                  }}
                />

                {/* 毕业院校 */}
                <TextInput
                  label="毕业院校"
                  placeholder="请输入毕业院校全称"
                  required
                  className="md:col-span-2"
                  value={formData.school}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, school: e.target.value }));
                    if (errors.school) setErrors((prev) => ({ ...prev, school: undefined }));
                  }}
                  error={errors.school}
                  classNames={{
                    input: 'rounded-lg border-gray-300 focus:border-[#0F4C81] focus:ring-2 focus:ring-[#0F4C81]/20',
                  }}
                />

                {/* 个人简介 */}
                <div className="md:col-span-2 space-y-2">
                  <Textarea
                    label="个人简介"
                    placeholder="请简要介绍您的职业技能背景、从业经历、擅长领域、教学成果等"
                    required
                    rows={4}
                    value={formData.introduction}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, introduction: e.target.value }));
                      if (errors.introduction)
                        setErrors((prev) => ({ ...prev, introduction: undefined }));
                    }}
                    error={errors.introduction}
                    classNames={{
                      input: 'rounded-lg border-gray-300 focus:border-[#0F4C81] focus:ring-2 focus:ring-[#0F4C81]/20',
                    }}
                  />
                  <p className="text-xs text-gray-500">字数要求：不超过500字</p>
                </div>
              </div>
            </section>

            {/* 证件上传模块 */}
            <section>
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <Certificate size={20} className="text-[#0F4C81] mr-2" weight="bold" />
                资质材料上传
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <UploadBox
                    label="职业技能认证/教师资格证"
                    withAsterisk
                    accept="image/*,.pdf"
                    acceptTip="支持JPG/PNG/PDF格式，文件大小不超过10MB"
                    maxSize={10 * 1024 * 1024}
                    value={formData.teacherCert}
                    onChange={(url) => {
                      setFormData((prev) => ({ ...prev, teacherCert: url }));
                      if (errors.teacherCert) setErrors((prev) => ({ ...prev, teacherCert: undefined }));
                    }}
                    error={!!errors.teacherCert}
                  />
                  {errors.teacherCert && (
                    <Text size="xs" c="red" mt={4}>
                      {errors.teacherCert}
                    </Text>
                  )}
                </div>
                <div>
                  <UploadBox
                    label="学历/学位证书"
                    withAsterisk
                    accept="image/*,.pdf"
                    acceptTip="支持JPG/PNG/PDF格式，文件大小不超过10MB"
                    maxSize={10 * 1024 * 1024}
                    value={formData.eduCert}
                    onChange={(url) => {
                      setFormData((prev) => ({ ...prev, eduCert: url }));
                      if (errors.eduCert) setErrors((prev) => ({ ...prev, eduCert: undefined }));
                    }}
                    error={!!errors.eduCert}
                  />
                  {errors.eduCert && (
                    <Text size="xs" c="red" mt={4}>
                      {errors.eduCert}
                    </Text>
                  )}
                </div>
                <div>
                  <UploadBox
                    label="行业职业资格证书"
                    accept="image/*,.pdf"
                    acceptTip="支持JPG/PNG/PDF格式，文件大小不超过10MB"
                    maxSize={10 * 1024 * 1024}
                    value={formData.profCert}
                    onChange={(url) => {
                      setFormData((prev) => ({ ...prev, profCert: url }));
                      if (errors.profCert) setErrors((prev) => ({ ...prev, profCert: undefined }));
                    }}
                    error={!!errors.profCert}
                  />
                  {errors.profCert && (
                    <Text size="xs" c="red" mt={4}>
                      {errors.profCert}
                    </Text>
                  )}
                </div>
                <div>
                  <UploadBox
                    label="教学/项目成果证明"
                    accept="image/*,.pdf,.mp4"
                    acceptTip="支持图片/PDF/视频格式，文件大小不超过50MB"
                    maxSize={50 * 1024 * 1024}
                    value={formData.achievementCert}
                    onChange={(url) => {
                      setFormData((prev) => ({ ...prev, achievementCert: url }));
                      if (errors.achievementCert) setErrors((prev) => ({ ...prev, achievementCert: undefined }));
                    }}
                    error={!!errors.achievementCert}
                  />
                  {errors.achievementCert && (
                    <Text size="xs" c="red" mt={4}>
                      {errors.achievementCert}
                    </Text>
                  )}
                </div>
              </div>
            </section>

            {/* 提交区域 */}
            <section className="pt-4">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-sm text-[#6B7280] flex items-center">
                  <Info size={16} className="text-[#0F4C81] mr-1" />
                  带<span className="text-[#F53F3F]">*</span>项为必填项，填写完成后点击提交
                </div>
                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    className="border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    重置表单
                  </Button>
                  <Button
                    type="submit"
                    loading={submitting}
                    disabled={submitting}
                    leftSection={<PaperPlaneTilt size={16} />}
                    className="bg-[#0F4C81] hover:bg-[#0F4C81]/90 text-white"
                  >
                    {submitting ? '提交中...' : '提交申请'}
                  </Button>
                </div>
              </div>
            </section>
          </form>
        </Paper>
      </Container>
    </div>
  );
}

