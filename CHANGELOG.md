# 更新日志

## [1.2.0] - 2025-11-02

### ✨ 重大改进

#### 🔄 规范化转换规则
基于JoinQuant和Ptrade官方文档，完全重构API转换逻辑，实现正确的规范化转换。

#### 🎯 新增转换规则（关键差异）

**日志函数转换**
- ✅ `log.info()` → `log()`
- ✅ `log.debug()` → `log()`
- ✅ `log.warn()` → `log()`
- ✅ `log.error()` → `log()`

**持仓访问转换**
- ✅ `context.portfolio.positions` → `get_positions()`
- ✅ `context.portfolio.positions[stock]` → `get_position(stock)`

**历史数据获取**
- ✅ `attribute_history()` → `get_history()`
- ✅ `history()` → `get_history()`

**行情快照**
- ✅ `get_current_data()` → `get_snapshot()`

**市场数据**
- ✅ `get_all_securities()` → `get_market_list()`

**手续费设置**
- ✅ `set_order_cost()` → `set_commission()`

**交易函数**
- ✅ `order_target_percent()` → `order_target_value()`

**定时任务**
- ✅ `run_weekly()` → `run_daily()`
- ✅ `run_monthly()` → `run_daily()`

### 📝 改进的警告系统

- ✅ 更智能的兼容性检测
- ✅ 详细的转换说明和注意事项
- ✅ 带emoji的清晰分类提示
- ✅ 针对性的修改建议

### 📊 转换质量提升

- 支持更多API的自动转换（从约5个增加到15+个）
- 更准确地识别和转换context对象访问
- 正则表达式优化，避免误匹配
- 按优先级排序的转换规则

### 🧪 测试验证

- ✅ 通过综合测试用例（包含16处转换）
- ✅ 简单代码片段测试
- ✅ 所有转换规则验证通过

### 📖 文档更新

- 更新README中的API差异说明
- 添加详细的转换规则列表
- 标注需要手动调整的部分

---

## [1.1.0] - 之前版本

### 功能
- 基础API转换
- 文件读取和保存
- 转换报告生成

---

## 版本说明

- **主版本号**：重大功能变更或不兼容更新
- **次版本号**：新功能添加，向后兼容
- **修订号**：bug修复和小改进
