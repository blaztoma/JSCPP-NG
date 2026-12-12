#include <iostream>
#include <vector>

using namespace std;

int main() {
    const auto& sarasas = (vector<bool>{true, false});
    cout << "[";
    for (int i = 0; i < sarasas.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << (sarasas[i] ? "True" : "False");
    }
    cout << "]" << "\n";
    return 0;
}
