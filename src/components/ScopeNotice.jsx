export default function ScopeNotice({ message = 'Select a cluster and season to continue.' }) {
  return <div className="panel"><p className="empty-inline">{message}</p></div>;
}
