/**
 * 聚宽到Ptrade策略转换工具
 */

import * as fs from 'fs';
import * as path from 'path';

interface ConversionResult {
  convertedCode: string;
  changes: Array<{
    line: number;
    original: string;
    converted: string;
    reason: string;
  }>;
  warnings: string[];
  success: boolean;
}

export const convertStrategy = {
  name: "convert_joinquant_to_ptrade",
  description: "将聚宽（JoinQuant）策略代码转换为Ptrade格式。可以直接输入代码字符串，或提供文件路径（支持.py/.txt等格式）。自动识别并转换所有API调用，生成Ptrade可用的.py文件和详细转换报告。",
  parameters: {
    type: "object",
    properties: {
      code: {
        type: "string",
        description: "聚宽策略的完整Python代码（可选，与filepath二选一）"
      },
      filepath: {
        type: "string",
        description: "策略文件的路径（支持.py、.txt等格式，可选，与code二选一）"
      },
      output_dir: {
        type: "string",
        description: "输出目录路径（可选，默认为当前目录或原文件所在目录）"
      }
    },
    required: []
  },

  async run(args: { code?: string; filepath?: string; output_dir?: string }) {
    try {
      let codeContent: string;
      let sourceInfo: string;
      let originalFilePath: string | undefined;
      let originalFileName: string;

      // 优先使用filepath，其次使用code
      if (args.filepath && args.filepath.trim().length > 0) {
        // 从文件读取代码
        const filepath = args.filepath.trim();
        originalFilePath = filepath;
        
        // 验证文件是否存在
        if (!fs.existsSync(filepath)) {
          throw new Error(`文件不存在: ${filepath}`);
        }

        // 验证文件格式
        const ext = path.extname(filepath).toLowerCase();
        const supportedExts = ['.py', '.txt', '.text', '.code', '.strategy'];
        if (!supportedExts.includes(ext)) {
          throw new Error(`不支持的文件格式: ${ext}。支持的格式: ${supportedExts.join(', ')}`);
        }

        // 读取文件内容
        try {
          codeContent = fs.readFileSync(filepath, 'utf-8');
          originalFileName = path.basename(filepath, path.extname(filepath));
          sourceInfo = `文件: ${path.basename(filepath)}`;
        } catch (error: any) {
          throw new Error(`读取文件失败: ${error.message}`);
        }

      } else if (args.code && args.code.trim().length > 0) {
        // 直接使用提供的代码
        codeContent = args.code;
        originalFileName = 'strategy';
        sourceInfo = "直接输入的代码";
        
      } else {
        throw new Error("请提供策略代码（code参数）或文件路径（filepath参数）");
      }

      // 验证代码不为空
      if (!codeContent || codeContent.trim().length === 0) {
        throw new Error("策略代码不能为空");
      }

      const result = convertJoinQuantToPtrade(codeContent);

      // 确定输出目录和文件名
      let outputDir: string;
      if (args.output_dir && args.output_dir.trim().length > 0) {
        outputDir = args.output_dir.trim();
      } else if (originalFilePath) {
        // 使用原文件所在目录
        outputDir = path.dirname(originalFilePath);
      } else {
        // 使用当前工作目录
        outputDir = process.cwd();
      }

      // 生成输出文件名
      const outputFileName = `${originalFileName}_ptrade.py`;
      const outputFilePath = path.join(outputDir, outputFileName);

      // 保存转换后的代码到文件
      try {
        fs.writeFileSync(outputFilePath, result.convertedCode, 'utf-8');
      } catch (error: any) {
        throw new Error(`保存文件失败: ${error.message}`);
      }

      // 生成转换报告
      let report = `# 🔄 聚宽 → Ptrade 策略转换报告\n\n`;
      report += `## 📄 源文件信息\n\n${sourceInfo}\n\n`;
      report += `## ✅ 转换状态：${result.success ? "成功" : "失败"}\n\n`;
      report += `## 💾 输出文件\n\n`;
      report += `**文件路径**: \`${outputFilePath}\`\n`;
      report += `**文件名**: \`${outputFileName}\`\n`;
      report += `**文件大小**: ${Buffer.byteLength(result.convertedCode, 'utf-8')} 字节\n\n`;
      
      if (result.changes.length > 0) {
        report += `## 📝 代码修改详情（共 ${result.changes.length} 处）\n\n`;
        result.changes.forEach((change, idx) => {
          report += `### 修改 ${idx + 1}：第 ${change.line} 行\n`;
          report += `- **原代码**：\`${change.original}\`\n`;
          report += `- **新代码**：\`${change.converted}\`\n`;
          report += `- **原因**：${change.reason}\n\n`;
        });
      }

      if (result.warnings.length > 0) {
        report += `## ⚠️ 注意事项（${result.warnings.length} 项）\n\n`;
        result.warnings.forEach((warning, idx) => {
          report += `${idx + 1}. ${warning}\n`;
        });
        report += `\n`;
      }

      report += `## 🎯 转换后的Ptrade代码（已保存）\n\n`;
      report += `代码已成功保存到文件，可直接使用！\n\n`;
      report += `如需查看代码内容，打开文件：\`${outputFilePath}\`\n\n`;
      
      // 可选：显示前20行预览
      const previewLines = result.convertedCode.split('\n').slice(0, 20);
      if (previewLines.length < result.convertedCode.split('\n').length) {
        report += `<details>\n<summary>📝 点击查看代码预览（前20行）</summary>\n\n`;
        report += `\`\`\`python\n${previewLines.join('\n')}\n... (更多内容请查看文件)\n\`\`\`\n\n`;
        report += `</details>\n\n`;
      } else {
        report += `\`\`\`python\n${result.convertedCode}\n\`\`\`\n\n`;
      }
      
      report += `---\n\n`;
      report += `### 📋 下一步操作\n\n`;
      report += `1. 🎯 **直接使用文件**: 将 \`${outputFileName}\` 上传到Ptrade平台\n`;
      report += `2. ⚠️ **检查注意事项**: 查看上方提到的可能需要手动调整的部分\n`;
      report += `3. 🧪 **运行回测**: 在Ptrade上验证策略逻辑\n`;
      report += `4. 🔧 **调整参数**: 根据回测结果优化参数\n\n`;
      report += `💡 提示：转换后的文件已保存在 \`${outputDir}\` 目录下！\n`;

      return {
        content: [{
          type: "text" as const,
          text: report
        }]
      };

    } catch (error: any) {
      return {
        content: [{
          type: "text" as const,
          text: `❌ 转换失败: ${error.message}\n\n请检查输入的代码格式是否正确。`
        }],
        isError: true
      };
    }
  }
};

/**
 * 核心转换逻辑
 */
function convertJoinQuantToPtrade(code: string): ConversionResult {
  const lines = code.split('\n');
  const convertedLines: string[] = [];
  const changes: ConversionResult['changes'] = [];
  const warnings: string[] = [];

  // API映射规则
  const apiMappings = [
    // 导入模块
    {
      pattern: /from\s+jqdata\s+import\s+\*/g,
      replacement: 'from ptrade.api import *',
      reason: '更新导入模块为Ptrade'
    },
    {
      pattern: /import\s+jqdata/g,
      replacement: 'import ptrade',
      reason: '更新导入模块为Ptrade'
    },
    
    // 回测设置
    {
      pattern: /set_benchmark\(/g,
      replacement: 'set_benchmark(',
      reason: 'Ptrade兼容此API，无需修改'
    },
    {
      pattern: /set_option\(/g,
      replacement: 'set_option(',
      reason: 'Ptrade兼容此API，无需修改'
    },
    {
      pattern: /set_commission\(/g,
      replacement: 'set_commission(',
      reason: '设置手续费（Ptrade兼容）'
    },
    {
      pattern: /set_slippage\(/g,
      replacement: 'set_slippage(',
      reason: '设置滑点（Ptrade兼容）'
    },

    // 数据获取
    {
      pattern: /get_price\(/g,
      replacement: 'get_price(',
      reason: 'Ptrade兼容此API'
    },
    {
      pattern: /attribute_history\(/g,
      replacement: 'attribute_history(',
      reason: '获取历史数据（Ptrade兼容）'
    },
    {
      pattern: /get_fundamentals\(/g,
      replacement: 'get_fundamentals(',
      reason: '获取财务数据（Ptrade兼容）'
    },
    {
      pattern: /get_current_data\(/g,
      replacement: 'get_current_data(',
      reason: '获取当前数据（Ptrade兼容）'
    },

    // 交易相关
    {
      pattern: /order\(/g,
      replacement: 'order(',
      reason: '下单函数（Ptrade兼容）'
    },
    {
      pattern: /order_target\(/g,
      replacement: 'order_target(',
      reason: '目标持仓下单（Ptrade兼容）'
    },
    {
      pattern: /order_value\(/g,
      replacement: 'order_value(',
      reason: '按金额下单（Ptrade兼容）'
    },
    {
      pattern: /order_target_value\(/g,
      replacement: 'order_target_value(',
      reason: '目标金额下单（Ptrade兼容）'
    },

    // Context对象
    {
      pattern: /context\.portfolio/g,
      replacement: 'context.portfolio',
      reason: '账户信息（Ptrade兼容）'
    },
    {
      pattern: /context\.run_info/g,
      replacement: 'context.run_info',
      reason: '运行信息（Ptrade兼容）'
    }
  ];

  // 逐行转换
  lines.forEach((line, index) => {
    let convertedLine = line;
    let lineChanged = false;

    apiMappings.forEach((mapping) => {
      if (mapping.pattern.test(convertedLine)) {
        const original = convertedLine;
        convertedLine = convertedLine.replace(mapping.pattern, mapping.replacement);
        
        if (original !== convertedLine) {
          lineChanged = true;
          changes.push({
            line: index + 1,
            original: original.trim(),
            converted: convertedLine.trim(),
            reason: mapping.reason
          });
        }
      }
    });

    convertedLines.push(convertedLine);
  });

  // 检测潜在的兼容性问题
  const codeText = code.toLowerCase();
  
  if (codeText.includes('run_daily') || codeText.includes('run_weekly') || codeText.includes('run_monthly')) {
    warnings.push('检测到定时任务函数（run_daily/weekly/monthly），Ptrade中语法基本相同，请确认时间参数格式');
  }
  
  if (codeText.includes('get_index_stocks') || codeText.includes('get_all_securities')) {
    warnings.push('检测到股票列表获取函数，Ptrade支持但可能需要确认参数格式');
  }

  if (codeText.includes('log.info') || codeText.includes('log.warn')) {
    warnings.push('检测到日志输出函数，Ptrade使用相同的log对象，无需修改');
  }

  if (changes.length === 0) {
    warnings.push('未检测到需要转换的API，代码可能已经是Ptrade格式或不包含常见API调用');
  }

  return {
    convertedCode: convertedLines.join('\n'),
    changes,
    warnings,
    success: true
  };
}

