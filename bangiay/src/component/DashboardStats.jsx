import { Package, Grid3x3, Zap, TrendingUp } from "lucide-react";

export default function DashboardStats({ stats }) {
  const defaultStats = {
    totalProducts: 0,
    totalCategories: 0,
    activeProducts: 0,
    ...stats
  };

  const statCards = [
    {
      label: "Tổng sản phẩm",
      value: defaultStats.totalProducts,
      icon: Package,
      color: "bg-blue-500",
      lightBg: "bg-blue-50"
    },
    {
      label: "Danh mục",
      value: defaultStats.totalCategories,
      icon: Grid3x3,
      color: "bg-purple-500",
      lightBg: "bg-purple-50"
    },
    {
      label: "Sản phẩm hoạt động",
      value: defaultStats.activeProducts,
      icon: Zap,
      color: "bg-green-500",
      lightBg: "bg-green-50"
    },
    {
      label: "Cập nhật gần đây",
      value: "Hôm nay",
      icon: TrendingUp,
      color: "bg-orange-500",
      lightBg: "bg-orange-50"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statCards.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <div
            key={idx}
            className={`${stat.lightBg} rounded-xl shadow-md hover:shadow-lg transition-shadow p-6`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {typeof stat.value === "number" ? stat.value : stat.value}
                </p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <Icon size={24} className="text-white" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
