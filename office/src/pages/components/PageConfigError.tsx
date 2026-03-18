/**
 * 页面配置解析失败组件
 */
export function PageConfigError() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center text-gray-500">
        <p className="text-lg mb-2">页面配置解析失败</p>
        <p className="text-sm">请检查页面配置数据是否正确</p>
      </div>
    </div>
  );
}

