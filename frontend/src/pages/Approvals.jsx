import { Fragment, useState } from 'react';
import { api, inr } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { Card, Message, StatusBadge } from '../components/ui';

export default function Approvals() {
  const { data: pending, error, reload } = useFetch(
    () => api.purchaseOrders.list({ status: 'PENDING_APPROVAL' }), [], 5000,
  );
  const { data: review } = useFetch(() => api.purchaseOrders.list({ status: 'PENDING_BUDGET_REVIEW' }), [], 5000);
  const [approver, setApprover] = useState('procurement.manager');
  const [msg, setMsg] = useState({});
  const [expanded, setExpanded] = useState({});

  const toggle = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const decide = async (po, approve) => {
    const comment = approve ? 'Approved' : prompt('Rejection reason', 'Not required this quarter');
    if (!approve && comment === null) return;
    try {
      const fn = approve ? api.purchaseOrders.approve : api.purchaseOrders.reject;
      const res = await fn(po.purchaseOrderId, { approverId: approver, comment });
      setMsg({ success: `${res.purchaseOrderId} ${res.status}` });
      reload();
    } catch (err) { setMsg({ error: err }); }
  };

  return (
    <>
      <h2>Approvals</h2>
      <Message {...msg} />
      <Card title="Awaiting Approval (budget reserved)" actions={(
        <label>Approver <input value={approver} onChange={(e) => setApprover(e.target.value)} /></label>
      )}>
        <Message error={error} />
        <table>
          <thead><tr><th>PO</th><th>Supplier</th><th>Department</th><th>Description</th><th>Requested by</th><th>Amount</th><th /></tr></thead>
          <tbody>
            {(pending || []).length === 0 && <tr><td colSpan={7}>No purchase orders awaiting approval.</td></tr>}
            {(pending || []).map((po) => (
              <Fragment key={po.id}>
                <tr>
                  <td>
                    <button className="btn" style={{ padding: '2px 6px', marginRight: 4, fontSize: '0.85em' }} onClick={() => toggle(po.id)}>
                      {expanded[po.id] ? '▾' : '▸'}
                    </button>
                    {po.purchaseOrderId}
                  </td>
                  <td>{po.supplierName}</td><td>{po.department}</td>
                  <td>{po.description || '—'}</td>
                  <td>{po.requestedBy}</td><td>{inr(po.totalAmount)}</td>
                  <td className="actions">
                    <button className="btn primary" onClick={() => decide(po, true)}>Approve</button>
                    <button className="btn danger" onClick={() => decide(po, false)}>Reject</button>
                  </td>
                </tr>
                {expanded[po.id] && (
                  <tr>
                    <td colSpan={7} style={{ background: '#f5f7fa', padding: '8px 16px' }}>
                      <strong>Line Items</strong>
                      <table className="compact" style={{ marginTop: 4 }}>
                        <thead><tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr></thead>
                        <tbody>
                          {(po.items || []).map((item, idx) => (
                            // eslint-disable-next-line react/no-array-index-key
                            <tr key={idx}>
                              <td>{item.itemName}</td><td>{item.quantity}</td>
                              <td>{inr(item.unitPrice)}</td><td>{inr(item.lineTotal)}</td>
                            </tr>
                          ))}
                          {(!po.items || po.items.length === 0) && <tr><td colSpan={4}>No items</td></tr>}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </Card>

      <Card title="Blocked – Pending Budget Review (cannot be approved)">
        <table>
          <thead><tr><th>PO</th><th>Department</th><th>Amount</th><th>Status</th><th>Reason</th></tr></thead>
          <tbody>
            {(review || []).map((po) => (
              <tr key={po.id}>
                <td>{po.purchaseOrderId}</td><td>{po.department}</td><td>{inr(po.totalAmount)}</td>
                <td><StatusBadge status={po.status} /></td><td className="reason">{po.statusReason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
