// sampleData.js — Three pre-loaded sample datasets for quick demo

export const SAMPLES = {
  monthly_sales: {
    label: '📈 Monthly Sales',
    description: 'Retail revenue, units sold & avg order value over 12 months',
    csv: `month,revenue,units_sold,avg_order_value,returns
Jan-2024,142500,1840,77.45,112
Feb-2024,128300,1620,79.20,98
Mar-2024,167800,2105,79.71,134
Apr-2024,155200,1990,77.99,121
May-2024,183600,2340,78.46,145
Jun-2024,176400,2210,79.82,139
Jul-2024,92300,1180,78.22,88
Aug-2024,198700,2490,79.80,156
Sep-2024,214500,2680,80.07,168
Oct-2024,231800,2890,80.21,182
Nov-2024,287400,3540,81.19,221
Dec-2024,312600,3820,81.84,238`,
  },

  ecommerce_kpis: {
    label: '🛒 E-commerce KPIs',
    description: 'Traffic, conversion rate, cart abandonment & ROAS',
    csv: `week,sessions,conversion_rate,cart_abandonment,roas,revenue
Week-1,48200,3.42,68.5,4.2,185400
Week-2,51600,3.58,67.1,4.5,198700
Week-3,46800,3.21,71.2,3.9,174200
Week-4,55200,3.74,65.8,4.8,212600
Week-5,49100,3.45,69.0,4.3,189300
Week-6,52800,3.61,66.5,4.6,201800
Week-7,38400,2.85,74.8,3.2,134600
Week-8,57600,3.89,64.2,5.1,228400
Week-9,61200,4.02,62.9,5.4,247100
Week-10,58900,3.94,63.8,5.2,235600
Week-11,64500,4.18,61.4,5.7,262300
Week-12,71200,4.45,59.1,6.1,298400`,
  },

  saas_metrics: {
    label: '☁️ SaaS Metrics',
    description: 'MRR, churn rate, CAC, LTV & NPS over 10 months',
    csv: `month,mrr,churn_rate,new_customers,churned_customers,cac,ltv,nps
Jan-2024,124000,2.8,142,48,380,4820,42
Feb-2024,131500,2.5,158,42,365,5120,45
Mar-2024,138200,2.3,171,38,350,5380,47
Apr-2024,145800,2.1,184,35,342,5640,49
May-2024,152400,1.9,196,31,335,5890,52
Jun-2024,168900,1.7,218,27,322,6210,55
Jul-2024,141200,4.2,112,68,410,4980,38
Aug-2024,178400,1.5,238,24,308,6580,58
Sep-2024,187600,1.4,251,22,298,6820,61
Oct-2024,198200,1.3,264,19,285,7140,63`,
  },
}
