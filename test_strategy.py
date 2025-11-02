# 聚宽双均线策略示例
from jqdata import *

def initialize(context):
    """初始化函数"""
    set_benchmark('000300.XSHG')
    set_option('use_real_price', True)
    set_commission(PerTrade(buy_cost=0.0003, sell_cost=0.0013, min_cost=5))
    log.info('双均线策略初始化完成')
    
    # 设置股票池
    g.security = '000001.XSHE'
    g.ma_short = 5
    g.ma_long = 20
    
def handle_data(context, data):
    """主要交易逻辑"""
    stock = g.security
    
    # 获取历史数据
    prices = attribute_history(stock, g.ma_long, '1d', ['close'])
    
    # 计算均线
    ma_short = prices['close'][-g.ma_short:].mean()
    ma_long = prices['close'].mean()
    
    # 获取当前持仓
    current_position = context.portfolio.positions.get(stock)
    
    # 交易逻辑
    if ma_short > ma_long:
        # 金叉买入
        if current_position is None or current_position.total_amount == 0:
            order_target(stock, 1000)
            log.info(f'买入信号：MA5={ma_short:.2f} > MA20={ma_long:.2f}')
    
    elif ma_short < ma_long:
        # 死叉卖出
        if current_position is not None and current_position.total_amount > 0:
            order_target(stock, 0)
            log.info(f'卖出信号：MA5={ma_short:.2f} < MA20={ma_long:.2f}')
    
    # 获取当前价格
    current_price = get_price(stock, end_date=context.current_dt, frequency='1d', count=1)
    
    # 打印账户信息
    log.info(f'当前价格: {current_price.close.values[0]:.2f}')
    log.info(f'账户总资产: {context.portfolio.total_value:.2f}')

