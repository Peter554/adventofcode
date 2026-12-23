from __future__ import annotations

import abc
import collections
import dataclasses
from pathlib import Path

import graphviz


def part_1(input: Path) -> int:
    gates = parse_input(input)

    outputs = {}
    for gate in dependency_order(gates):
        outputs[gate.output] = gate.output_value(outputs)

    return int(
        "".join(
            [
                str(v)
                for k, v in sorted(outputs.items(), reverse=True)
                if k.startswith("z") and isinstance(v, int)
            ]
        ),
        base=2,
    )


def part_2(input: Path) -> None:
    gates = parse_input(input)

    draw_graph(gates)

    # Found by visual inspection
    # so specific to my input.
    crossed_wires = [
        "z10",
        "z17",
        "z39",
        "vcf",
        "fhg",
        "tnc",
        "dvb",
        "fsq",
    ]
    print(",".join(sorted(crossed_wires)))


def parse_input(input: Path) -> dict[str, Gate]:
    raw_intial_wire_values, raw_gates = input.read_text().strip().split("\n\n")

    gates = {}

    for line in raw_intial_wire_values.splitlines():
        wire, value = line.split(": ")
        gates[wire] = InitGate(wire, int(value))

    for line in raw_gates.splitlines():
        raw_inputs, output = line.split(" -> ")
        if " AND " in raw_inputs:
            input_a, input_b = raw_inputs.split(" AND ")
            gates[output] = AndGate(output, (input_a, input_b))
        elif " OR " in raw_inputs:
            input_a, input_b = raw_inputs.split(" OR ")
            gates[output] = OrGate(output, (input_a, input_b))
        elif " XOR " in raw_inputs:
            input_a, input_b = raw_inputs.split(" XOR ")
            gates[output] = XOrGate(output, (input_a, input_b))
        else:
            raise ValueError("Unknown gate type")

    return gates


@dataclasses.dataclass(frozen=True)
class Gate(abc.ABC):
    output: str

    @abc.abstractmethod
    def output_value(self, wires: dict[str, int | None]) -> int: ...


@dataclasses.dataclass(frozen=True)
class InitGate(Gate):
    value: int

    def output_value(self, wires: dict[str, int | None]) -> int:
        return self.value


@dataclasses.dataclass(frozen=True)
class WiredGate(Gate):
    output: str
    inputs: tuple[str, str]

    def output_value(self, wires: dict[str, int | None]) -> int:
        a = wires[self.inputs[0]]
        if a is None:
            raise ValueError(f"Input wire {self.inputs[0]} has no value")
        b = wires[self.inputs[1]]
        if b is None:
            raise ValueError(f"Input wire {self.inputs[1]} has no value")
        return self._output_value(a, b)

    @abc.abstractmethod
    def _output_value(self, a: int, b: int) -> int:
        pass


class AndGate(WiredGate):
    def _output_value(self, a: int, b: int) -> int:
        return a & b


class OrGate(WiredGate):
    def _output_value(self, a: int, b: int) -> int:
        return a | b


class XOrGate(WiredGate):
    def _output_value(self, a: int, b: int) -> int:
        return a ^ b


def dependency_order(gates: dict[str, Gate]) -> list[Gate]:
    graph = collections.defaultdict(set)
    in_degrees = collections.defaultdict(int)
    for gate in gates.values():
        match gate:
            case InitGate():
                _ = graph[gate.output]  # Ensure output wire is in graph
                in_degrees[gate.output] = 0
            case WiredGate():
                graph[gate.inputs[0]].add(gate.output)
                graph[gate.inputs[1]].add(gate.output)
                _ = graph[gate.output]  # Ensure output wire is in graph
                in_degrees[gate.output] = 2
            case _:
                raise TypeError(f"Unknown gate type: {type(gate)}")

    ordered_gates = []
    q = [wire for wire in graph if in_degrees[wire] == 0]
    while q:
        wire = q.pop()
        ordered_gates.append(gates[wire])
        for dependent in graph[wire]:
            in_degrees[dependent] -= 1
            if in_degrees[dependent] == 0:
                q.append(dependent)
    return ordered_gates


def draw_graph(gates: dict[str, Gate]) -> None:
    dot = graphviz.Digraph("adder", format="svg")
    dot.attr(rankdir="LR")

    def sort_key(gate: str):
        if gate[0] in "xyz":
            return (int(gate[1:]), "xyz".index(gate[0]))
        return (999, 0)

    def node_text(gate: str) -> str:
        match gates[gate]:
            case InitGate():
                return gate
            case AndGate():
                return f"[AND] {gate}"
            case OrGate():
                return f"[OR] {gate}"
            case XOrGate():
                return f"[XOR] {gate}"
            case _:
                raise TypeError(f"Unknown gate type: {type(gates[gate])}")

    def node_shape(gate: str) -> str:
        if gate.startswith(("x", "y")):
            return "circle"
        elif gate.startswith("z"):
            return "doublecircle"
        else:
            return "box"

    def node_fillcolour(gate: str) -> str:
        match gates[gate]:
            case InitGate():
                return "white"
            case AndGate():
                return "salmon"
            case OrGate():
                return "lightgreen"
            case XOrGate():
                return "lightblue"
            case _:
                raise TypeError(f"Unknown gate type: {type(gates[gate])}")

    for gate in sorted(gates, key=sort_key):
        dot.node(
            gate,
            node_text(gate),
            shape=node_shape(gate),
            fillcolor=node_fillcolour(gate),
            style="filled",
        )

    for gate in sorted(gates, key=sort_key):
        match gate := gates[gate]:
            case WiredGate():
                input_a, input_b = sorted(gate.inputs)
                dot.edge(input_a, gate.output)
                dot.edge(input_b, gate.output)
            case InitGate():
                pass
            case _:
                raise TypeError(f"Unknown gate type: {type(gate)}")

    dot.render("adder", cleanup=True)


if __name__ == "__main__":
    DATA_DIR = Path(__file__).parent.parent.parent / "data/day24"
    part_2(DATA_DIR / "input.txt")
