import { useState, useEffect } from 'react';
import {
  Modal,
  Stepper,
  Button,
  Group,
  TextInput,
  Textarea,
  FileButton,
  Stack,
  Text,
  Select,
  MultiSelect,
  Paper,
  Progress,
  Center,
  Image,
  Divider,
  Badge,
  ActionIcon,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  Upload,
  Check,
  X,
  Video,
  Image as ImageIcon,
  Calendar,
  MapPin,
  Buildings,
  ArrowLeft,
  ArrowRight,
} from '@phosphor-icons/react';
import {
  createVideo,
  uploadVideoFile,
  uploadCoverImage,
  type CreateVideoRequest,
  type VideoType,
} from '../../../api/video';
import {
  getTeacherEnterprises,
  type TeacherEnterprise,
} from '../../../api/teacherEnterprise';

interface VideoUploadModalProps {
  opened: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

export default function VideoUploadModal({ opened, onClose, onSubmit }: VideoUploadModalProps) {
  const [active, setActive] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // 步骤1: 选择企业
  const [enterprises, setEnterprises] = useState<TeacherEnterprise[]>([]);
  const [selectedEnterpriseIds, setSelectedEnterpriseIds] = useState<string[]>([]);

  // 步骤2: 选择视频类型
  const [videoType, setVideoType] = useState<VideoType | null>(null);

  // 步骤3: 视频类型相关配置
  const [courseId, setCourseId] = useState<string | null>(null);
  const [courseChapterId, setCourseChapterId] = useState<string | null>(null);
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [eventName, setEventName] = useState('');
  const [eventTheme, setEventTheme] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');

  // 步骤4: 上传视频
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoDuration, setVideoDuration] = useState('');
  const [videoFileSize, setVideoFileSize] = useState(0);

  // 步骤5: 填写视频信息
  const [videoName, setVideoName] = useState('');
  const [description, setDescription] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverUrl, setCoverUrl] = useState('');

  useEffect(() => {
    if (opened) {
      loadEnterprises();
    } else {
      // 重置所有状态
      resetForm();
    }
  }, [opened]);

  const loadEnterprises = async () => {
    try {
      const data = await getTeacherEnterprises();
      setEnterprises(data);
    } catch (error: any) {
      notifications.show({
        title: '加载失败',
        message: error.message || '加载企业列表失败',
        color: 'red',
      });
    }
  };

  const resetForm = () => {
    setActive(0);
    setSubmitting(false);
    setUploadProgress(0);
    setSelectedEnterpriseIds([]);
    setVideoType(null);
    setCourseId(null);
    setCourseChapterId(null);
    setCategory('');
    setTags([]);
    setEventName('');
    setEventTheme('');
    setEventDate('');
    setEventLocation('');
    setVideoFile(null);
    setVideoDuration('');
    setVideoFileSize(0);
    setVideoName('');
    setDescription('');
    setCoverFile(null);
    setCoverUrl('');
  };

  const handleVideoFileSelect = (file: File | null) => {
    if (!file) return;

    // 验证文件类型
    if (!file.type.startsWith('video/')) {
      notifications.show({
        title: '文件类型错误',
        message: '请选择视频文件',
        color: 'red',
      });
      return;
    }

    // 验证文件大小（例如：最大2GB）
    const maxSize = 2 * 1024 * 1024 * 1024;
    if (file.size > maxSize) {
      notifications.show({
        title: '文件过大',
        message: '视频文件大小不能超过2GB',
        color: 'red',
      });
      return;
    }

    setVideoFile(file);
    setVideoFileSize(file.size);

    // 创建视频元素来获取时长
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      window.URL.revokeObjectURL(video.src);
      const duration = video.duration;
      const hours = Math.floor(duration / 3600);
      const minutes = Math.floor((duration % 3600) / 60);
      const seconds = Math.floor(duration % 60);
      setVideoDuration(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    };
    video.src = URL.createObjectURL(file);
  };

  const handleCoverFileSelect = (file: File | null) => {
    if (!file) return;

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      notifications.show({
        title: '文件类型错误',
        message: '请选择图片文件',
        color: 'red',
      });
      return;
    }

    setCoverFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setCoverUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleNext = () => {
    if (active === 0) {
      if (selectedEnterpriseIds.length === 0) {
        notifications.show({
          title: '请选择企业',
          message: '至少需要选择一个企业',
          color: 'yellow',
        });
        return;
      }
    } else if (active === 1) {
      if (!videoType) {
        notifications.show({
          title: '请选择视频类型',
          message: '请选择视频类型',
          color: 'yellow',
        });
        return;
      }
    } else if (active === 2) {
      // 验证视频类型相关配置
      if (videoType === 'COURSE' && (!courseId || !courseChapterId)) {
        notifications.show({
          title: '请完善信息',
          message: '请选择课程和章节',
          color: 'yellow',
        });
        return;
      } else if (videoType === 'STANDALONE' && !category) {
        notifications.show({
          title: '请完善信息',
          message: '请选择视频分类',
          color: 'yellow',
        });
        return;
      } else if (videoType === 'GUEST_SPEECH') {
        if (!eventName || !eventTheme || !eventDate || !eventLocation) {
          notifications.show({
            title: '请完善信息',
            message: '请填写所有活动信息',
            color: 'yellow',
          });
          return;
        }
      }
    } else if (active === 3) {
      if (!videoFile) {
        notifications.show({
          title: '请上传视频',
          message: '请选择视频文件',
          color: 'yellow',
        });
        return;
      }
    } else if (active === 4) {
      if (!videoName.trim()) {
        notifications.show({
          title: '请填写视频名称',
          message: '视频名称不能为空',
          color: 'yellow',
        });
        return;
      }
    }
    setActive((current) => (current < 5 ? current + 1 : current));
  };

  const handleBack = () => {
    setActive((current) => (current > 0 ? current - 1 : current));
  };

  const handleSubmit = async () => {
    if (!videoFile || !videoName.trim()) {
      notifications.show({
        title: '请完善信息',
        message: '请上传视频并填写视频名称',
        color: 'yellow',
      });
      return;
    }

    try {
      setSubmitting(true);
      setUploadProgress(10);

      // 上传视频文件
      notifications.show({
        title: '上传中',
        message: '正在上传视频文件...',
        color: 'blue',
      });
      const uploadedVideoUrl = await uploadVideoFile(videoFile);
      setUploadProgress(50);

      // 上传封面图片（如果有）
      let uploadedCoverUrl = '';
      if (coverFile) {
        setUploadProgress(60);
        uploadedCoverUrl = await uploadCoverImage(coverFile);
        setCoverUrl(uploadedCoverUrl);
        setUploadProgress(70);
      }

      // 创建视频记录
      setUploadProgress(80);
      const requestData: CreateVideoRequest = {
        enterpriseIds: selectedEnterpriseIds.map(id => Number(id)),
        videoType: videoType!,
        videoName: videoName.trim(),
        videoUrl: uploadedVideoUrl,
        duration: videoDuration,
        fileSize: videoFileSize,
        description: description.trim() || undefined,
        coverUrl: uploadedCoverUrl || undefined,
      };

      if (videoType === 'COURSE') {
        requestData.courseId = Number(courseId);
        requestData.courseChapterId = Number(courseChapterId);
      } else if (videoType === 'STANDALONE') {
        requestData.category = category;
        requestData.tags = tags.join(',');
      } else if (videoType === 'GUEST_SPEECH') {
        requestData.eventName = eventName;
        requestData.eventTheme = eventTheme;
        requestData.eventDate = eventDate;
        requestData.eventLocation = eventLocation;
      }

      await createVideo(requestData);
      setUploadProgress(100);

      notifications.show({
        title: '上传成功',
        message: '视频已成功上传',
        color: 'green',
      });

      onSubmit();
    } catch (error: any) {
      notifications.show({
        title: '上传失败',
        message: error.message || '上传视频失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  const enterpriseOptions = enterprises.map(e => ({
    value: e.enterpriseApplicationId.toString(),
    label: e.companyName,
  }));

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="xs">
          <Video size={24} weight="bold" className="text-indigo-600" />
          <Text fw={600} size="lg">上传视频</Text>
        </Group>
      }
      size="xl"
      closeOnClickOutside={!submitting}
      closeOnEscape={!submitting}
      styles={{
        body: { 
          padding: '24px',
          overflowX: 'hidden',
        },
        content: {
          overflowX: 'hidden',
        },
      }}
    >
      <Stepper 
        active={active} 
        onStepClick={setActive} 
        size="sm"
        styles={{
          root: {
            width: '100%',
            overflow: 'hidden',
          },
          steps: {
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'flex-start',
            marginBottom: '32px',
            width: '100%',
            gap: '12px',
            rowGap: '16px',
          },
          step: {
            flex: '0 1 auto',
            minWidth: '120px',
            maxWidth: '100%',
          },
          stepBody: {
            marginTop: '8px',
            textAlign: 'center',
          },
          stepLabel: {
            fontSize: '12px',
            wordBreak: 'break-word',
            lineHeight: '1.4',
          },
          stepDescription: {
            fontSize: '11px',
            wordBreak: 'break-word',
            lineHeight: '1.3',
            marginTop: '4px',
          },
          separator: {
            flex: '0 0 auto',
            minWidth: '12px',
            maxWidth: '20px',
            margin: '0 4px',
          },
        }}
      >
        {/* 步骤1: 选择企业 */}
        <Stepper.Step 
          label="选择企业" 
          description="选择要关联的企业"
          icon={<Buildings size={18} />}
        >
          <Stack gap="lg" mt="xl">
            <Paper p="md" radius="md" withBorder className="bg-gray-50/50">
              <Stack gap="md">
                <MultiSelect
                  label={
                    <Group gap={4}>
                      <Text fw={500}>选择企业</Text>
                      <Badge size="xs" color="red" variant="dot">必填</Badge>
                    </Group>
                  }
                  placeholder="搜索并选择要关联的企业（可多选）"
                  data={enterpriseOptions}
                  value={selectedEnterpriseIds}
                  onChange={(value) => setSelectedEnterpriseIds(value)}
                  required
                  searchable
                  clearable
                  size="md"
                  styles={{
                    input: {
                      fontSize: '14px',
                    },
                  }}
                />
                {selectedEnterpriseIds.length > 0 && (
                  <Group gap="xs" mt="xs">
                    <Text size="sm" c="dimmed">已选择：</Text>
                    {selectedEnterpriseIds.map((id) => {
                      const enterprise = enterprises.find(e => e.enterpriseApplicationId.toString() === id);
                      return enterprise ? (
                        <Badge key={id} color="indigo" variant="light" size="sm">
                          {enterprise.companyName}
                        </Badge>
                      ) : null;
                    })}
                  </Group>
                )}
                <Text size="xs" c="dimmed" className="flex items-center gap-1">
                  <Buildings size={14} />
                  您可以为多个企业同时上传视频
                </Text>
              </Stack>
            </Paper>
          </Stack>
        </Stepper.Step>

        {/* 步骤2: 选择视频类型 */}
        <Stepper.Step 
          label="视频类型" 
          description="选择视频类型"
          icon={<Video size={18} />}
        >
          <Stack gap="lg" mt="xl">
            <Paper p="md" radius="md" withBorder className="bg-gray-50/50">
              <Stack gap="md">
                <Select
                  label={
                    <Group gap={4}>
                      <Text fw={500}>视频类型</Text>
                      <Badge size="xs" color="red" variant="dot">必填</Badge>
                    </Group>
                  }
                  placeholder="请选择视频类型"
                  data={[
                    { value: 'COURSE', label: '📚 课程视频' },
                    { value: 'STANDALONE', label: '🎬 独立视频' },
                    { value: 'GUEST_SPEECH', label: '🎤 嘉宾讲话' },
                  ]}
                  value={videoType}
                  onChange={(value) => setVideoType(value as VideoType | null)}
                  required
                  size="md"
                />
                {videoType && (
                  <Paper p="sm" radius="sm" className="bg-indigo-50 border-indigo-200">
                    <Text size="sm" c="indigo">
                      {videoType === 'COURSE' && '课程视频：需要选择对应的课程和章节'}
                      {videoType === 'STANDALONE' && '独立视频：需要选择分类和标签'}
                      {videoType === 'GUEST_SPEECH' && '嘉宾讲话：需要填写活动相关信息'}
                    </Text>
                  </Paper>
                )}
              </Stack>
            </Paper>
          </Stack>
        </Stepper.Step>

        {/* 步骤3: 视频类型相关配置 */}
        <Stepper.Step 
          label="配置信息" 
          description="填写视频相关配置"
          icon={<Check size={18} />}
        >
          <Stack gap="lg" mt="xl">
            <Paper p="md" radius="md" withBorder className="bg-gray-50/50">
              <Stack gap="md">
                {videoType === 'COURSE' && (
                  <>
                    <Select
                      label={
                        <Group gap={4}>
                          <Text fw={500}>选择课程</Text>
                          <Badge size="xs" color="red" variant="dot">必填</Badge>
                        </Group>
                      }
                      placeholder="请选择课程"
                      data={[]} // TODO: 从API获取课程列表
                      value={courseId}
                      onChange={setCourseId}
                      required
                      size="md"
                    />
                    <Select
                      label={
                        <Group gap={4}>
                          <Text fw={500}>选择章节</Text>
                          <Badge size="xs" color="red" variant="dot">必填</Badge>
                        </Group>
                      }
                      placeholder="请先选择课程"
                      data={[]} // TODO: 从API获取章节列表
                      value={courseChapterId}
                      onChange={setCourseChapterId}
                      required
                      disabled={!courseId}
                      size="md"
                    />
                  </>
                )}

                {videoType === 'STANDALONE' && (
                  <>
                    <Select
                      label={
                        <Group gap={4}>
                          <Text fw={500}>视频分类</Text>
                          <Badge size="xs" color="red" variant="dot">必填</Badge>
                        </Group>
                      }
                      placeholder="请选择视频分类"
                      data={[
                        { value: '技术', label: '💻 技术' },
                        { value: '管理', label: '📊 管理' },
                        { value: '营销', label: '📈 营销' },
                        { value: '其他', label: '📌 其他' },
                      ]}
                      value={category}
                      onChange={(value) => setCategory(value || '')}
                      required
                      size="md"
                    />
                    <MultiSelect
                      label="视频标签"
                      placeholder="输入标签（可多选）"
                      data={[]}
                      value={tags}
                      onChange={(value) => setTags(value)}
                      searchable
                      size="md"
                    />
                  </>
                )}

                {videoType === 'GUEST_SPEECH' && (
                  <>
                    <TextInput
                      label={
                        <Group gap={4}>
                          <Text fw={500}>活动名称</Text>
                          <Badge size="xs" color="red" variant="dot">必填</Badge>
                        </Group>
                      }
                      placeholder="请输入活动名称"
                      value={eventName}
                      onChange={(e) => setEventName(e.target.value)}
                      required
                      size="md"
                    />
                    <TextInput
                      label={
                        <Group gap={4}>
                          <Text fw={500}>活动主题</Text>
                          <Badge size="xs" color="red" variant="dot">必填</Badge>
                        </Group>
                      }
                      placeholder="请输入活动主题"
                      value={eventTheme}
                      onChange={(e) => setEventTheme(e.target.value)}
                      required
                      size="md"
                    />
                    <Group grow>
                      <TextInput
                        label={
                          <Group gap={4}>
                            <Calendar size={14} />
                            <Text fw={500}>活动日期</Text>
                            <Badge size="xs" color="red" variant="dot">必填</Badge>
                          </Group>
                        }
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        required
                        size="md"
                      />
                      <TextInput
                        label={
                          <Group gap={4}>
                            <MapPin size={14} />
                            <Text fw={500}>活动地点</Text>
                            <Badge size="xs" color="red" variant="dot">必填</Badge>
                          </Group>
                        }
                        placeholder="请输入活动地点"
                        value={eventLocation}
                        onChange={(e) => setEventLocation(e.target.value)}
                        required
                        size="md"
                      />
                    </Group>
                  </>
                )}
              </Stack>
            </Paper>
          </Stack>
        </Stepper.Step>

        {/* 步骤4: 上传视频 */}
        <Stepper.Step 
          label="上传视频" 
          description="选择并上传视频文件"
          icon={<Upload size={18} />}
        >
          <Stack gap="lg" mt="xl">
            {!videoFile ? (
              <Paper
                p="xl"
                radius="md"
                withBorder
                className="border-dashed border-2 border-gray-300 hover:border-indigo-400 transition-colors cursor-pointer bg-gray-50/50"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'video/*';
                  input.onchange = (e: any) => {
                    if (e.target.files?.[0]) {
                      handleVideoFileSelect(e.target.files[0]);
                    }
                  };
                  input.click();
                }}
              >
                <Center>
                  <Stack align="center" gap="md">
                    <div className="p-4 rounded-full bg-indigo-100">
                      <Upload size={32} weight="bold" className="text-indigo-600" />
                    </div>
                    <Stack align="center" gap="xs">
                      <Text fw={500} size="lg">点击或拖拽上传视频文件</Text>
                      <Text size="sm" c="dimmed">支持 MP4、AVI、MOV 等格式，最大 2GB</Text>
                    </Stack>
                  </Stack>
                </Center>
              </Paper>
            ) : (
              <Paper p="md" radius="md" withBorder className="bg-gray-50/50">
                <Stack gap="md">
                  <Group justify="space-between" align="center">
                    <Group gap="sm">
                      <div className="p-2 rounded bg-green-100">
                        <Check size={20} weight="bold" className="text-green-600" />
                      </div>
                      <div>
                        <Text fw={500} size="sm" lineClamp={1}>
                          {videoFile.name}
                        </Text>
                        <Group gap="md" mt={4}>
                          <Text size="xs" c="dimmed">
                            📦 {(videoFileSize / 1024 / 1024).toFixed(2)} MB
                          </Text>
                          {videoDuration && (
                            <Text size="xs" c="dimmed">
                              ⏱️ {videoDuration}
                            </Text>
                          )}
                        </Group>
                      </div>
                    </Group>
                    <Badge color="green" variant="light">已选择</Badge>
                  </Group>
                  <Divider />
                  <div className="relative">
                    <video
                      src={URL.createObjectURL(videoFile)}
                      controls
                      className="w-full rounded-lg"
                      style={{ maxHeight: '300px', backgroundColor: '#000' }}
                    />
                  </div>
                  <Button
                    variant="subtle"
                    color="red"
                    size="xs"
                    onClick={() => {
                      setVideoFile(null);
                      setVideoDuration('');
                      setVideoFileSize(0);
                    }}
                    leftSection={<X size={14} />}
                  >
                    重新选择
                  </Button>
                </Stack>
              </Paper>
            )}

            {submitting && (
              <Paper p="md" radius="md" withBorder className="bg-blue-50/50">
                <Stack gap="sm">
                  <Group justify="space-between">
                    <Text size="sm" fw={500}>上传进度</Text>
                    <Text size="sm" fw={600} c="indigo">{uploadProgress}%</Text>
                  </Group>
                  <Progress value={uploadProgress} animated size="lg" color="indigo" />
                </Stack>
              </Paper>
            )}
          </Stack>
        </Stepper.Step>

        {/* 步骤5: 填写视频信息 */}
        <Stepper.Step 
          label="视频信息" 
          description="填写视频名称和描述"
          icon={<ImageIcon size={18} />}
        >
          <Stack gap="lg" mt="xl">
            <Paper p="md" radius="md" withBorder className="bg-gray-50/50">
              <Stack gap="md">
                <TextInput
                  label={
                    <Group gap={4}>
                      <Text fw={500}>视频名称</Text>
                      <Badge size="xs" color="red" variant="dot">必填</Badge>
                    </Group>
                  }
                  placeholder="请输入视频名称"
                  value={videoName}
                  onChange={(e) => setVideoName(e.target.value)}
                  required
                  size="md"
                />

                <Textarea
                  label="视频描述"
                  placeholder="请输入视频描述（可选，建议详细描述视频内容）"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  minRows={4}
                  size="md"
                />
              </Stack>
            </Paper>

            <Paper p="md" radius="md" withBorder className="bg-gray-50/50">
              <Stack gap="md">
                <Text size="sm" fw={500} mb="xs">
                  视频封面（可选）
                </Text>
                {!coverUrl ? (
                  <FileButton onChange={handleCoverFileSelect} accept="image/*">
                    {(props) => (
                      <Button
                        {...props}
                        leftSection={<ImageIcon size={16} />}
                        variant="outline"
                        fullWidth
                        size="md"
                      >
                        选择封面图片
                      </Button>
                    )}
                  </FileButton>
                ) : (
                  <Stack gap="sm">
                    <div className="relative">
                      <Image src={coverUrl} alt="封面预览" radius="md" style={{ maxHeight: '200px', objectFit: 'cover' }} />
                      <ActionIcon
                        variant="filled"
                        color="red"
                        size="sm"
                        radius="xl"
                        style={{ position: 'absolute', top: 8, right: 8 }}
                        onClick={() => {
                          setCoverFile(null);
                          setCoverUrl('');
                        }}
                      >
                        <X size={14} />
                      </ActionIcon>
                    </div>
                    <Button
                      variant="subtle"
                      size="xs"
                      onClick={() => {
                        setCoverFile(null);
                        setCoverUrl('');
                      }}
                    >
                      重新选择封面
                    </Button>
                  </Stack>
                )}
                <Text size="xs" c="dimmed">
                  建议尺寸：16:9，支持 JPG、PNG 格式
                </Text>
              </Stack>
            </Paper>
          </Stack>
        </Stepper.Step>

        <Stepper.Completed>
          <Center h={200}>
            <Stack align="center" gap="md">
              <Check size={48} weight="bold" className="text-green-500" />
              <Text size="lg" fw={500}>视频信息已填写完成</Text>
              <Text size="sm" c="dimmed">点击提交按钮完成上传</Text>
            </Stack>
          </Center>
        </Stepper.Completed>
      </Stepper>

      <Divider my="xl" />
      <Group justify="space-between" mt="md">
        <Text size="sm" c="dimmed">
          步骤 {active + 1} / 5
        </Text>
        <Group>
          {active > 0 && (
            <Button 
              variant="subtle" 
              onClick={handleBack} 
              disabled={submitting}
              leftSection={<ArrowLeft size={16} />}
            >
              上一步
            </Button>
          )}
          {active < 5 ? (
            <Button 
              onClick={handleNext} 
              disabled={submitting}
              className="bg-indigo-600 hover:bg-indigo-700"
              rightSection={<ArrowRight size={16} />}
            >
              下一步
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              loading={submitting}
              className="bg-indigo-600 hover:bg-indigo-700"
              leftSection={<Check size={16} />}
            >
              提交上传
            </Button>
          )}
        </Group>
      </Group>
    </Modal>
  );
}
