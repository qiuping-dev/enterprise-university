// 教师角色的AI助手组件
// 根据文档说明，教师不能查看学生AI助手聊天记录，只能使用个人AI对话
// 因此直接复用学生角色的AIAssistant组件
import AIAssistant from '../AIAssistant';

const TeacherAIAssistant = () => {
  return <AIAssistant />;
};

export default TeacherAIAssistant;
