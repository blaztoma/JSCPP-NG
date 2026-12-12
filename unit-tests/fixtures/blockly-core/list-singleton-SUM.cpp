#include <iostream>
#include <numeric>
#include <vector>

using namespace std;

int main() {
    auto sarasas = vector<int>{3};
    cout << accumulate(sarasas.begin(), sarasas.end(), 0) << "\n";
    return 0;
}
