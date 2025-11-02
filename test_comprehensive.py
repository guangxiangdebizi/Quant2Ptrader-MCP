# JoinQuant综合测试策略 - 包含各种需要转换的API
from jqdata import *

def initialize(context):
    # 设置基准和参数
    set_benchmark('000300.XSHG')
    set_option('use_real_price', True)
    set_order_cost(OrderCost(open_tax=0, close_tax=0.001, open_commission=0.0003, close_commission=0.0003, min_commission=5))
    
    # 定时任务
    run_daily(market_open, time='9:30')
    run_weekly(weekly_rebalance, weekday=1)
    run_monthly(monthly_report, monthday=1)
    
    # 设置股票池
    g.stocks = get_index_stocks('000300.XSHG')
    log.info('策略初始化完成')

def market_open(context):
    log.debug('市场开盘')
    
def weekly_rebalance(context):
    log.warn('周度调仓')
    
def monthly_report(context):
    log.error('月度报告')

def handle_data(context, data):
    # 获取历史数据
    hist_data = attribute_history('000001.XSHE', 20, '1d', ['close', 'volume'])
    price_data = get_price('000001.XSHE', start_date='2020-01-01', end_date='2020-12-31', frequency='daily')
    
    # 获取当前数据
    current = get_current_data()
    snapshot = current['000001.XSHE']
    
    # 获取财务数据
    fundamentals = get_fundamentals(query(valuation).filter(valuation.code == '000001.XSHE'))
    
    # 获取持仓信息
    positions = context.portfolio.positions
    if '000001.XSHE' in positions:
        position = context.portfolio.positions['000001.XSHE']
        log.info(f'持仓数量: {position.total_amount}')
    
    # 账户信息
    total_value = context.portfolio.total_value
    cash = context.portfolio.available_cash
    market_value = context.portfolio.market_value
    
    # 下单
    order('000001.XSHE', 100)
    order_target('000002.XSHE', 1000)
    order_value('000003.XSHE', 10000)
    order_target_value('000004.XSHE', 50000)
    order_target_percent('000005.XSHE', 0.1)
    
    # 获取所有证券
    all_stocks = get_all_securities(types=['stock'])
    
    log.info('交易执行完成')

