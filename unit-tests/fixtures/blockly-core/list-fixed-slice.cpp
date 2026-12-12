#include <iostream>
#include <vector>

using namespace std;

int main() {
    vector<int> a = {3, 1, 3, 2};
    const auto& sarasas = (vector<int>(a.begin() + 1, a.begin() + 3));
    cout << "[";
    for (int i = 0; i < sarasas.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << sarasas[i];
    }
    cout << "]" << "\n";
    return 0;
}
