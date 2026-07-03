-- 对话表
CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  messages TEXT NOT NULL,  -- JSON 格式存储消息列表
  intent TEXT DEFAULT 'unknown',
  status TEXT DEFAULT 'active',  -- active, transferred, closed
  agent_id TEXT,
  satisfaction INTEGER,
  feedback TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- FAQ 知识库表
CREATE TABLE IF NOT EXISTS faq (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT DEFAULT 'unknown',  -- refund, order_query, tech_support, unknown
  keywords TEXT,  -- 逗号分隔的关键词
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT,
  type TEXT DEFAULT 'customer',  -- customer, agent, admin
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations(status);
CREATE INDEX IF NOT EXISTS idx_conversations_created_at ON conversations(created_at);
CREATE INDEX IF NOT EXISTS idx_faq_category ON faq(category);

-- 插入示例 FAQ 数据
INSERT OR IGNORE INTO faq (id, question, answer, category, keywords) VALUES
(1, '如何申请退款？', '您可以在订单详情页面点击"申请退款"按钮，填写退款原因后提交。退款申请将在1-3个工作日内审核。', 'refund', '退款,申请退款,退货'),
(2, '退款需要多久到账？', '退款通常在审核通过后的3-5个工作日内到账，具体到账时间取决于您的支付方式。', 'refund', '退款,到账时间,退款周期'),
(3, '如何查询我的订单？', '您可以在"我的订单"页面查看所有订单，也可以根据订单号搜索特定订单。', 'order_query', '查询订单,订单状态,我的订单'),
(4, '订单多久能发货？', '正常情况下，订单将在24小时内发货。您可以在订单详情页面查看物流信息。', 'order_query', '发货时间,物流,配送'),
(5, '产品出现质量问题怎么办？', '如果产品出现质量问题，请您联系技术支持，我们会为您安排换货或维修。', 'tech_support', '质量问题,故障,维修,换货'),
(6, '如何联系技术支持？', '您可以通过在线客服联系技术支持，或拨打技术支持热线：400-123-4567。', 'tech_support', '技术支持,联系方式,客服电话');
