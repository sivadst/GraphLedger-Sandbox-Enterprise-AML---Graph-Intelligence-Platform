import networkx as nx
from database import get_db

def build_graph():
    conn = get_db()
    cursor = conn.cursor()
    
    G = nx.DiGraph()
    
    # Add Customers
    cursor.execute("SELECT id, risk_score FROM customers")
    for row in cursor.fetchall():
        G.add_node(row['id'], type='customer', risk_score=row['risk_score'])
        
    # Add Merchants
    cursor.execute("SELECT id, risk_score FROM merchants")
    for row in cursor.fetchall():
        G.add_node(row['id'], type='merchant', risk_score=row['risk_score'])
        
    # Add Transactions as edges
    cursor.execute("SELECT source_id, target_id, amount, is_fraud FROM transactions")
    for row in cursor.fetchall():
        if G.has_edge(row['source_id'], row['target_id']):
            G[row['source_id']][row['target_id']]['weight'] += row['amount']
            if row['is_fraud']:
                G[row['source_id']][row['target_id']]['is_fraud'] = 1
        else:
            G.add_edge(row['source_id'], row['target_id'], weight=row['amount'], is_fraud=row['is_fraud'])
            
    conn.close()
    return G

def calculate_metrics():
    G = build_graph()
    
    print("Calculating Degree Centrality...")
    degree_cent = nx.degree_centrality(G)
    
    print("Calculating PageRank...")
    pagerank = nx.pagerank(G, weight='weight')
    
    # Calculate simple community detection (connected components) on an undirected version
    print("Finding Connected Components...")
    undirected_G = G.to_undirected()
    components = list(nx.connected_components(undirected_G))
    
    # Just outputting a few to verify
    nodes = list(G.nodes())[:5]
    for n in nodes:
        print(f"Node: {n}, Degree: {degree_cent[n]:.4f}, PageRank: {pagerank[n]:.4f}")
        
    return degree_cent, pagerank, components

if __name__ == "__main__":
    calculate_metrics()
