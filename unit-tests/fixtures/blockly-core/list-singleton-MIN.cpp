#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    auto sarasas = vector<int>{3};
    cout << *min_element(sarasas.begin(), sarasas.end()) << "\n";
    return 0;
}
