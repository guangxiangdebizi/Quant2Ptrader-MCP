// 测试转换功能的脚本
const { convertStrategy } = require('./build/tools/convertStrategy.js');
const fs = require('fs');

async function testConversion() {
  console.log('🧪 开始测试转换功能...\n');
  
  try {
    // 测试1: 使用test_comprehensive.py文件
    console.log('📝 测试案例1: 综合测试文件');
    console.log('=' .repeat(60));
    
    const result = await convertStrategy.run({
      filepath: 'test_comprehensive.py',
      output_dir: '.'
    });
    
    console.log(result.content[0].text);
    console.log('\n' + '=' .repeat(60) + '\n');
    
    // 测试2: 直接代码测试
    console.log('📝 测试案例2: 简单代码片段');
    console.log('=' .repeat(60));
    
    const simpleCode = `from jqdata import *

def initialize(context):
    log.info('初始化')
    set_benchmark('000300.XSHG')

def handle_data(context, data):
    positions = context.portfolio.positions
    log.debug('处理数据')
    order('000001.XSHE', 100)
`;
    
    const result2 = await convertStrategy.run({
      code: simpleCode,
      output_dir: '.'
    });
    
    console.log(result2.content[0].text);
    console.log('\n' + '=' .repeat(60));
    
    console.log('\n✅ 测试完成！\n');
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
    process.exit(1);
  }
}

testConversion();

