const createFlowchartData = (data) => {
    // Generate nodes
    const nodes = tasks.map((task, i) => ({
        id: task.task_id,
        position: { x: (i % 3) * 300, y: Math.floor(i / 3) * 150 }, // basic grid layout
        data: {
        label: `${task.title}\n(Risk: ${task.risk_level})`,
        confidence: task.confidence
        },
        style: {
        border: '1px solid #888',
        background: task.risk_level === 'high' ? '#fca5a5' : '#bbf7d0',
        borderRadius: 8,
        padding: 10
        }
    }));

    // Generate edges
    const edges = [];
    tasks.forEach(task => {
        (task.dependencies || []).forEach(dep => {
        edges.push({
            id: `e-${dep}-${task.task_id}`,
            source: dep,
            target: task.task_id,
            animated: true
        });
        });
    });
  }